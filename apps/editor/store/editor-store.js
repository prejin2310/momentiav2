import { createItemId } from "../lib/item-id.js";
import { mapDraftValues } from "../lib/draft-storage.js";
import { localDrafts as draftStorage } from "../lib/local-drafts.js";
import {
  draftSchemaVersion,
  assertDraftCompatible,
  draftVisible,
  draftName,
  failDraft,
  editableAppearance,
} from "../lib/draft-schema.js";
import { createStore } from "zustand/vanilla";
import {
  getInvitationTemplate,
  getFieldValue,
  setFieldValue,
  mergeTemplateData,
  createRepeatableItem,
} from "@repo/themes";
import { studioConfig, getImageRestrictions } from "@repo/config";
import { studioContent } from "@repo/content";
import { toast } from "@repo/ui/utils";
import {
  findField,
  validateModel,
  fieldKey,
  reconcile,
} from "../lib/field-validation.js";
import { prepareLocalMedia } from "../lib/local-media.js";
import { moveItem } from "../lib/studio-schema.js";
import { resolveWeddingClock } from "../lib/wedding-time.js";

const splitAppearance = ({ sections, sectionOrder, ...appearance }) => ({
  appearance,
  sectionVisibility: sections,
  sectionOrder,
});
const combine = (doc) => ({
  ...doc.appearance,
  sections: doc.sectionVisibility,
  sectionOrder: doc.sectionOrder,
});
const clone = (value) => mergeTemplateData(value);
const below = (key, prefix) => key === prefix || key.startsWith(`${prefix}.`);
const omitErrors = (errors, prefix) =>
  Object.fromEntries(
    Object.entries(errors).filter(([key]) => !below(key, prefix)),
  );

function createDocument(template) {
  const content = clone(template.defaultContent);
  // Stable collection IDs are local document data; the frozen template is untouched.
  const identify = (field, value, path = "") => {
    if (!value || typeof value !== "object") return;
    if (field.item && Array.isArray(value))
      value.forEach((item, index) => {
        if (
          item &&
          typeof item === "object" &&
          !Array.isArray(item) &&
          !item.id
        )
          item.id = `initial:${path}:${index}`;
        identify(field.item, item, `${path}.${index}`);
      });
    else if (field.fields)
      for (const [name, child] of Object.entries(field.fields))
        identify(child, value[name], `${path}.${name}`);
  };
  identify(template.schema.content, content);
  const appearance = clone(template.config);
  const doc = {
    draftId: createItemId(),
    name: "",
    ownerUid: null,
    previewThumbnail: null,
    storageRevision: 0,
    saveError: null,
    templateId: template.id,
    templateVersion: template.version,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastSavedAt: null,
    saveStatus: "unsaved",
    revision: 0,
    past: [],
    future: [],
    content,
    ...splitAppearance(appearance),
    validContent: content,
    validAppearance: splitAppearance(appearance).appearance,
    errors: {},
    mediaErrors: {},
    pending: {},
    dirty: true,
  };
  return {
    ...doc,
    defaults: clone({ content, ...splitAppearance(appearance) }),
  };
}

function validateDocument(template, doc) {
  const appearance = combine(doc);
  const models = { content: doc.content, appearance };
  const nextContent = validateModel(
    template.schema.content,
    doc.content,
    doc.validContent,
    "content",
    models,
  );
  const nextAppearance = validateModel(
    template.schema.appearance,
    appearance,
    {
      ...doc.validAppearance,
      sections: doc.sectionVisibility,
      sectionOrder: doc.sectionOrder,
    },
    "appearance",
    models,
  );
  const clock = resolveWeddingClock(doc.content.wedding);
  if (clock?.error) nextContent.errors["content:wedding.time"] = clock.error;
  const invalidClock = [
    "date",
    "time",
    "timeZone",
    "utcOffset",
    "endDateTime",
  ].some((key) => nextContent.errors[`content:wedding.${key}`]);
  let rawContent = doc.content;
  let validContent = nextContent.value;
  if (invalidClock)
    validContent = reconcile(doc.validContent, {
      ...validContent,
      wedding: doc.validContent.wedding,
    });
  else if (clock?.dateTime) {
    const old = doc.validContent.wedding;
    let endDateTime = validContent.wedding.endDateTime;
    const duration = Date.parse(old.endDateTime) - Date.parse(old.dateTime);
    if (
      clock.dateTime !== old.dateTime &&
      doc.content.wedding.endDateTime === old.endDateTime &&
      Number.isFinite(duration) &&
      duration > 0
    )
      endDateTime = new Date(Date.parse(clock.dateTime) + duration)
        .toISOString()
        .replace(/\.\d{3}Z$/, "Z");
    if (endDateTime && Date.parse(endDateTime) <= Date.parse(clock.dateTime)) {
      nextContent.errors["content:wedding.endDateTime"] = "invalidDateRange";
      validContent = reconcile(doc.validContent, {
        ...validContent,
        wedding: old,
      });
    } else {
      const derived = { ...clock, ...(endDateTime ? { endDateTime } : {}) };
      rawContent = reconcile(doc.content, {
        ...doc.content,
        wedding: { ...doc.content.wedding, ...derived },
      });
      validContent = reconcile(doc.validContent, {
        ...validContent,
        wedding: { ...validContent.wedding, ...derived },
      });
    }
  }
  return {
    ...doc,
    content: rawContent,
    validContent,
    validAppearance: reconcile(
      doc.validAppearance,
      splitAppearance(nextAppearance.value).appearance,
    ),
    errors: { ...nextContent.errors, ...nextAppearance.errors },
  };
}

/** Provider-owned editing, history and draft lifecycle; storage stays in its adapter. */
export function createEditorStore(initialTemplateId) {
  const first =
    getInvitationTemplate(initialTemplateId) ??
    getInvitationTemplate(studioConfig.defaultTemplateId);
  const objectUrls = new Set();
  const requests = new Map();
  const media = new Map();
  const saveQueues = new Map();
  const persistedVersions = new Map();
  let localIdentity = null;
  const autosaveTimers = new Map();
  let historyGroup = null;
  let initialization;
  let recoveryId;
  const snapshot = ({
    content,
    appearance,
    sectionVisibility,
    sectionOrder,
    validContent,
    validAppearance,
  }) => ({
    content,
    appearance,
    sectionVisibility,
    sectionOrder,
    validContent,
    validAppearance,
  });
  function serializeDocument(doc) {
    const assetReferences = new Set(),
      assets = [];
    const data = mapDraftValues(
      {
        ...snapshot(doc),
        previewThumbnail: doc.previewThumbnail,
        selectedMusic: doc.content.music ?? null,
      },
      (value) => {
        if (!value.startsWith("blob:")) return value;
        const asset = media.get(value);
        if (!asset) failDraft("missingMedia");
        if (!assetReferences.has(asset.id)) assets.push(asset);
        assetReferences.add(asset.id);
        return `studio-asset:${asset.id}`;
      },
    );
    return {
      draft: {
        id: doc.draftId,
        name: doc.name,
        ownerUid: doc.ownerUid,
        schemaVersion: draftSchemaVersion,
        storageRevision: doc.storageRevision,
        templateId: doc.templateId,
        templateVersion: doc.templateVersion,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        lastSavedAt: new Date().toISOString(),
        assetReferences: [...assetReferences],
        ...data,
      },
      assets,
    };
  }
  function record(doc, next, group = null) {
    const now = Date.now();
    const grouped =
      group && historyGroup?.key === group && now - historyGroup.time < 1000;
    historyGroup = group ? { key: group, time: now } : null;
    return {
      ...next,
      past: grouped ? doc.past : [...doc.past, snapshot(doc)].slice(-50),
      future: [],
      revision: doc.revision + 1,
      dirty: true,
      saveStatus: "unsaved",
      updatedAt: new Date().toISOString(),
    };
  }
  async function saveDocument(id) {
    const doc = store.getState().documents[id];
    if (!doc || disposed) return false;
    if (!doc.dirty) return true;
    if (Object.keys(doc.pending).length) return false;
    const revision = doc.revision;
    const draftId = doc.draftId;
    const patch = (values) =>
      store.setState((state) => {
        const current = state.documents[id];
        if (current?.draftId !== draftId || current.revision !== revision)
          return {};
        return {
          documents: { ...state.documents, [id]: { ...current, ...values } },
        };
      });
    clearTimeout(autosaveTimers.get(id));
    autosaveTimers.delete(id);
    patch({ saveStatus: "saving" });
    try {
      const { draft, assets } = serializeDocument(doc);
      const savedAt = draft.lastSavedAt;
      const previous = saveQueues.get(draftId) ?? Promise.resolve();
      const operation = previous
        .catch(() => {})
        .then(async () => {
          const version = await draftStorage.save(
            draft,
            assets,
            persistedVersions.get(draftId) ?? doc.storageRevision,
            localIdentity,
          );
          persistedVersions.set(draftId, version);
          return version;
        });
      saveQueues.set(draftId, operation);
      const storageRevision = await operation;
      let pointerFailed = false;
      if (!disposed)
        await draftStorage
          .setActive(
            store.getState().documents[store.getState().templateId].draftId,
            localIdentity,
          )
          .catch(() => {
            pointerFailed = true;
          });
      if (saveQueues.get(draftId) === operation) saveQueues.delete(draftId);
      store.setState((state) => {
        const current = state.documents[id];
        if (
          current?.draftId !== draftId ||
          current.storageRevision > storageRevision
        )
          return {};
        return {
          documents: {
            ...state.documents,
            [id]: {
              ...current,
              lastSavedAt: savedAt,
              storageRevision,
              saveError: null,
              ...(current.revision === revision
                ? { dirty: false, saveStatus: "saved" }
                : {}),
            },
          },
        };
      });
      store.setState({ storageError: pointerFailed });
      if (!disposed) {
        const url = new URL(window.location.href);
        url.searchParams.set(
          "draft",
          store.getState().documents[store.getState().templateId].draftId,
        );
        window.history.replaceState(null, "", url);
      }
      return true;
    } catch (error) {
      const saveError = ["conflict", "deleted"].includes(error.code)
        ? "conflict"
        : error.name === "QuotaExceededError"
          ? "quota"
          : "storage";
      patch({ dirty: true, saveStatus: "failed", saveError });
      toast.error(
        saveError === "conflict"
          ? "draftConflict"
          : saveError === "quota"
            ? "draftQuota"
            : "draftSaveFailed",
        { id: `draft-save:${draftId}` },
      );
      return false;
    }
  }
  async function restore(id) {
    const identity = localIdentity;
    const result = await draftStorage.load(id, identity);
    if (disposed) return;
    if (identity !== localIdentity) failDraft("private");
    if (!result) throw new Error("Missing draft");
    const { draft, assets } = result;
    const template = assertDraftCompatible(draft);
    const urls = new Map();
    try {
      assets.forEach((asset) => {
        const url = URL.createObjectURL(asset.file);
        objectUrls.add(url);
        media.set(url, asset);
        urls.set(asset.id, url);
      });
      const restored = mapDraftValues(draft, (value) => {
        if (!value.startsWith("studio-asset:")) return value;
        const url = urls.get(value.slice(13));
        if (!url) throw new Error("Missing asset");
        return url;
      });
      const base = createDocument(template);
      const cached = validateDocument(template, {
        ...base,
        content: restored.validContent ?? base.content,
        appearance: mergeTemplateData(
          base.appearance,
          editableAppearance(
            template.schema.appearance,
            restored.validAppearance,
          ),
        ),
      });
      const doc = validateDocument(template, {
        ...base,
        content: restored.content,
        appearance: mergeTemplateData(
          base.appearance,
          editableAppearance(template.schema.appearance, restored.appearance),
        ),
        sectionVisibility: Object.fromEntries(
          Object.keys(base.sectionVisibility).map((key) => [
            key,
            restored.sectionVisibility?.[key] ?? base.sectionVisibility[key],
          ]),
        ),
        sectionOrder: [
          ...new Set([...(restored.sectionOrder ?? []), ...base.sectionOrder]),
        ].filter((key) => base.sectionOrder.includes(key)),
        // Persisted/imported preview caches never bypass current field validation.
        validContent: cached.validContent,
        validAppearance: cached.validAppearance,
        name: draft.name,
        ownerUid: draft.ownerUid,
        previewThumbnail: restored.previewThumbnail,
        storageRevision: draft.storageRevision,
        draftId: draft.id,
        createdAt: draft.createdAt,
        updatedAt: draft.updatedAt,
        lastSavedAt: draft.lastSavedAt,
        dirty: false,
        saveStatus: "saved",
      });
      persistedVersions.set(draft.id, draft.storageRevision);
      store.setState((state) => ({
        templateId: template.id,
        documents: {
          ...Object.fromEntries(
            Object.entries(state.documents).map(([key, item]) => [
              key,
              { ...item, pending: {} },
            ]),
          ),
          [template.id]: doc,
        },
        resetRequest: null,
      }));
      historyGroup = null;
      cancelMediaRequests();
    } finally {
      cleanupUrls();
    }
  }
  let disposed = false;
  let releaseTimer;
  let store;
  function invalidate(prefix) {
    for (const key of requests.keys())
      if (below(key, prefix) || below(prefix, key)) {
        requests.get(key)?.controller?.abort();
        requests.delete(key);
      }
  }
  function cancelMediaRequests() {
    for (const request of requests.values()) request.controller?.abort();
    requests.clear();
  }
  function cleanupUrls() {
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      const used = new Set();
      const collect = (value) => {
        if (typeof value === "string" && value.startsWith("blob:"))
          used.add(value);
        else if (value && typeof value === "object")
          Object.values(value).forEach(collect);
      };
      for (const doc of Object.values(store.getState().documents)) {
        collect(doc.content);
        collect(doc.validContent);
        collect(doc.appearance);
        collect(doc.previewThumbnail);
        collect(doc.validAppearance);
        collect(doc.past);
        collect(doc.future);
      }
      for (const url of objectUrls)
        if (!used.has(url)) {
          URL.revokeObjectURL(url);
          objectUrls.delete(url);
          media.delete(url);
        }
    }, 250);
  }
  function write(id, scope, path, value) {
    const state = store.getState();
    const template = getInvitationTemplate(id);
    const doc = state.documents[id];
    const field = findField(template.schema, scope, path);
    if (!field || field.readOnly) return false;
    const current = getFieldValue(
      scope === "appearance" ? combine(doc) : doc.content,
      path,
    );
    if (
      field.type === "gallery" &&
      Array.isArray(value) &&
      value.length >
        getImageRestrictions(id, template.version, path).maxCount &&
      value.length > (current?.length ?? 0)
    ) {
      toast.validation("photoCountExceeded");
      return false;
    }
    if (
      field.fields &&
      current?.id &&
      value &&
      typeof value === "object" &&
      !value.id
    )
      value = { ...value, id: current.id };
    if (Object.is(current, value)) return true;
    invalidate(`${id}|${fieldKey(scope, path)}`);
    let next;
    if (scope === "appearance" && path.startsWith("sections.")) {
      const section = path.slice(9);
      if (
        !Object.hasOwn(template.config.sections, section) ||
        typeof value !== "boolean"
      )
        return false;
      next = {
        ...doc,
        sectionVisibility: { ...doc.sectionVisibility, [section]: value },
      };
    } else if (scope === "appearance" && path === "sectionOrder") {
      if (!Array.isArray(value)) return false;
      const order = [
        ...new Set([...value, ...template.config.sectionOrder]),
      ].filter((item) => template.config.sectionOrder.includes(item));
      next = { ...doc, sectionOrder: order };
    } else next = { ...doc, [scope]: setFieldValue(doc[scope], path, value) };
    const key = fieldKey(scope, path);
    next = validateDocument(template, {
      ...next,
      dirty: true,
      mediaErrors: omitErrors(doc.mediaErrors, key),
      pending: Object.fromEntries(
        Object.entries(doc.pending).filter(
          ([name]) => !below(name, key) && !below(key, name),
        ),
      ),
    });
    const continuous = [
      "text",
      "textarea",
      "url",
      "number",
      "colour",
      "color",
      "time",
      "date",
    ].includes(field.type);
    next = record(doc, next, continuous ? `${doc.draftId}|${key}` : null);
    store.setState({ documents: { ...state.documents, [id]: next } });
    cleanupUrls();
    return !Object.keys(next.errors).some((error) => below(error, key));
  }
  function defaultAt(doc, scope, path, field) {
    let current = scope === "appearance" ? combine(doc) : doc.content;
    let defaults =
      scope === "appearance"
        ? {
            ...doc.defaults.appearance,
            sections: doc.defaults.sectionVisibility,
            sectionOrder: doc.defaults.sectionOrder,
          }
        : doc.defaults.content;
    for (const part of path.split(".")) {
      if (Array.isArray(current)) {
        const item = current[Number(part)];
        defaults = item?.id
          ? defaults?.find((entry) => entry?.id === item.id)
          : defaults?.[Number(part)];
      } else defaults = defaults?.[part];
      current = current?.[part];
    }
    return clone(
      defaults ??
        field.default ??
        (field.fields ? createRepeatableItem({ item: field }) : ""),
    );
  }
  store = createStore((set, get) => ({
    templateId: first.id,
    documents: { [first.id]: createDocument(first) },
    resetRequest: null,
    ready: false,
    storageError: false,
    recoveryAvailable: false,
    draftDeleteError: null,
    setLocalIdentity(uid) {
      localIdentity = uid ?? null;
      const state = get();
      for (const [key, doc] of Object.entries(state.documents))
        if (!draftVisible(doc, localIdentity)) {
          for (const requestKey of requests.keys())
            if (requestKey.startsWith(`${key}|`)) {
              requests.get(requestKey)?.controller?.abort();
              requests.delete(requestKey);
            }
        }
      const documents = Object.fromEntries(
        Object.entries(state.documents).filter(([, doc]) =>
          draftVisible(doc, localIdentity),
        ),
      );
      if (!documents[state.templateId])
        documents[state.templateId] = createDocument(
          getInvitationTemplate(state.templateId),
        );
      set({ documents });
      cleanupUrls();
      // Guest drafts remain guest drafts. Sign-in never claims or uploads them.
    },
    async retryRecovery() {
      if (!recoveryId) return;
      if (await get().openDraft(recoveryId))
        set({ recoveryAvailable: false, storageError: false });
    },
    async initialize() {
      if (initialization) return initialization;
      initialization = (async () => {
        try {
          const params = new URLSearchParams(window.location.search);
          recoveryId =
            params.get("draft") ??
            (initialTemplateId
              ? null
              : await draftStorage.active(localIdentity));
          if (recoveryId) await restore(recoveryId);
        } catch {
          set({ storageError: true, recoveryAvailable: Boolean(recoveryId) });
        }
        set({ ready: true });
      })();
      return initialization;
    },
    async save() {
      return saveDocument(get().templateId);
    },
    async flush() {
      if (
        Object.values(get().documents).some(
          (doc) => Object.keys(doc.pending).length,
        )
      )
        return false;
      const results = await Promise.all(
        Object.keys(get().documents).map(saveDocument),
      );
      return (
        results.every(Boolean) &&
        !Object.values(get().documents).some(
          (doc) => doc.dirty || Object.keys(doc.pending).length,
        )
      );
    },
    async listDrafts() {
      try {
        const drafts = await draftStorage.list(localIdentity);
        set({ storageError: false });
        return drafts;
      } catch {
        set({ storageError: true });
        return [];
      }
    },
    async openDraft(id) {
      if (
        Object.values(get().documents).some(
          (doc) => Object.keys(doc.pending).length,
        )
      )
        return false;
      if (Object.values(get().documents).some((doc) => doc.dirty)) {
        const saved = await Promise.all(
          Object.entries(get().documents)
            .filter(([, doc]) => doc.dirty)
            .map(([key]) => saveDocument(key)),
        );
        if (saved.some((success) => !success)) return false;
      }
      try {
        await restore(id);
        set({ recoveryAvailable: false, storageError: false });
        return true;
      } catch {
        set({ storageError: true });
        return false;
      }
    },
    async deleteDraft(id, expectedRevision = null) {
      set({ draftDeleteError: null });
      // Protect every loaded document, including designs open in another tool tab.
      const inUse = () =>
        Object.values(get().documents).some((doc) => doc.draftId === id);
      if (inUse()) {
        set({ draftDeleteError: "protected" });
        return false;
      }
      try {
        // A previous failed save must not make an older version undeletable.
        await saveQueues.get(id)?.catch(() => {});
        if (inUse()) {
          set({ draftDeleteError: "protected" });
          return false;
        }
        const removed = await draftStorage.remove(
          id,
          get().documents[get().templateId].draftId,
          localIdentity,
          expectedRevision,
        );
        if (removed) saveQueues.delete(id);
        if (removed && recoveryId === id) {
          recoveryId = null;
          set({ recoveryAvailable: false });
        }
        return removed;
      } catch (error) {
        set({
          draftDeleteError:
            error.code === "conflict" ? "conflict" : "deleteFailed",
        });
        return false;
      }
    },
    async renameDraft(id, name) {
      if (!draftName(name)) return false;
      const entry = Object.entries(get().documents).find(
        ([, doc]) => doc.draftId === id,
      );
      if (entry) {
        const [key, doc] = entry;
        set((state) => ({
          documents: {
            ...state.documents,
            [key]: {
              ...doc,
              name: name.trim(),
              dirty: true,
              revision: doc.revision + 1,
              updatedAt: new Date().toISOString(),
              saveStatus: "unsaved",
            },
          },
        }));
        return saveDocument(key);
      }
      try {
        await draftStorage.rename(id, name, localIdentity);
        return true;
      } catch {
        return false;
      }
    },
    async duplicateDraft(id) {
      const identity = localIdentity;
      try {
        const entry = Object.entries(get().documents).find(
          ([, doc]) => doc.draftId === id,
        );
        if (entry) {
          const [key, doc] = entry;
          if (Object.keys(doc.pending).length) return false;
          const now = new Date().toISOString();
          const copy = {
            ...doc,
            draftId: createItemId(),
            name: `${doc.name || studioContent.persistence.untitled} ${studioContent.persistence.copySuffix}`.slice(
              0,
              120,
            ),
            storageRevision: 0,
            revision: 0,
            saveError: null,
            past: [],
            future: [],
            createdAt: now,
            updatedAt: now,
            lastSavedAt: now,
          };
          const { draft, assets } = serializeDocument(copy);
          copy.storageRevision = await draftStorage.create(
            draft,
            assets,
            identity,
          );
          if (identity !== localIdentity) return false;
          persistedVersions.set(copy.draftId, copy.storageRevision);
          set((state) => ({
            templateId: key,
            documents: {
              ...state.documents,
              [key]: { ...copy, dirty: false, saveStatus: "saved" },
            },
          }));
          historyGroup = null;
          cleanupUrls();
        } else {
          const saved = await draftStorage.load(id, localIdentity);
          if (!saved) return false;
          await draftStorage.duplicate(
            id,
            `${saved.draft.name || studioContent.persistence.untitled} ${studioContent.persistence.copySuffix}`.slice(
              0,
              120,
            ),
            localIdentity,
          );
        }
        toast.success("draftDuplicated");
        return true;
      } catch {
        toast.error("draftOperationFailed");
        return false;
      }
    },
    async exportDraft(id) {
      const identity = localIdentity;
      const entry = Object.entries(get().documents).find(
        ([, doc]) => doc.draftId === id,
      );
      try {
        if (
          entry &&
          (Object.keys(entry[1].pending).length ||
            !draftVisible(entry[1], localIdentity))
        )
          return false;
        const backup = entry
          ? await draftStorage.exportSnapshot(serializeDocument(entry[1]))
          : await draftStorage.export(id, localIdentity);
        if (identity !== localIdentity) return false;
        const url = URL.createObjectURL(backup.file);
        const link = document.createElement("a");
        link.href = url;
        link.download = backup.name;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        toast.success("draftExported");
        return true;
      } catch {
        toast.error("draftBackupFailed");
        return false;
      }
    },
    async importDraft(file) {
      try {
        await draftStorage.import(file, localIdentity);
        toast.success("draftImported");
        return true;
      } catch (error) {
        toast.error(
          error.name === "QuotaExceededError"
            ? "draftQuota"
            : error.code === "incompatible"
              ? "draftIncompatible"
              : "draftImportFailed",
        );
        return false;
      }
    },
    async newDraft() {
      if (Object.keys(get().documents[get().templateId].pending).length)
        return false;
      if (!(await get().save())) return false;
      const id = get().templateId;
      set((state) => ({
        documents: {
          ...state.documents,
          [id]: createDocument(getInvitationTemplate(id)),
        },
      }));
      historyGroup = null;
      cleanupUrls();
      return saveDocument(id);
    },
    breakHistoryGroup() {
      historyGroup = null;
    },
    undo() {
      get().travelHistory("past", "future");
    },
    redo() {
      get().travelHistory("future", "past");
    },
    travelHistory(from, to) {
      const id = get().templateId;
      const doc = get().documents[id];
      if (!doc[from].length) return;
      for (const key of requests.keys())
        if (key.startsWith(`${id}|`)) {
          requests.get(key)?.controller?.abort();
          requests.delete(key);
        }
      historyGroup = null;
      const previous = doc[from].at(-1);
      const next = validateDocument(getInvitationTemplate(id), {
        ...doc,
        ...previous,
        [from]: doc[from].slice(0, -1),
        [to]: [...doc[to], snapshot(doc)].slice(-50),
        pending: {},
        mediaErrors: {},
        dirty: true,
        saveStatus: "unsaved",
        revision: doc.revision + 1,
        updatedAt: new Date().toISOString(),
      });
      set((state) => ({ documents: { ...state.documents, [id]: next } }));
      cleanupUrls();
    },
    validate() {
      const id = get().templateId;
      const doc = validateDocument(
        getInvitationTemplate(id),
        get().documents[id],
      );
      set((state) => ({ documents: { ...state.documents, [id]: doc } }));
      return (
        Object.keys({ ...doc.errors, ...doc.mediaErrors, ...doc.pending })
          .length === 0
      );
    },
    selectTemplate(id) {
      const template = getInvitationTemplate(id);
      if (!template) return;
      cancelMediaRequests();
      historyGroup = null;
      set((state) => ({
        templateId: id,
        resetRequest: null,
        documents: {
          ...Object.fromEntries(
            Object.entries(state.documents).map(([key, doc]) => [
              key,
              { ...doc, pending: {} },
            ]),
          ),
          [id]: state.documents[id]
            ? { ...state.documents[id], pending: {} }
            : createDocument(template),
        },
      }));
    },
    change(scope, path, value) {
      return write(get().templateId, scope, path, value);
    },
    choosePalette(id) {
      const template = getInvitationTemplate(get().templateId);
      if (!Object.hasOwn(template.palettes, id)) return;
      const before = get().documents[get().templateId];
      write(get().templateId, "appearance", "paletteId", id);
      write(get().templateId, "appearance", "paletteOverrides", {});
      const current = get().documents[get().templateId];
      set((state) => ({
        documents: {
          ...state.documents,
          [state.templateId]: {
            ...current,
            past: [...before.past, snapshot(before)].slice(-50),
          },
        },
      }));
    },
    reorder(id, targetId) {
      const order = get().documents[get().templateId].sectionOrder;
      write(
        get().templateId,
        "appearance",
        "sectionOrder",
        moveItem(order, order.indexOf(id), order.indexOf(targetId)),
      );
    },
    async uploadMedia(scope, path, file, kind = "image", crop = null) {
      if (kind === "music") return false;
      if (!file) return false;
      const id = get().templateId;
      const key = fieldKey(scope, path);
      const requestKey = `${id}|${key}`;
      const limits = getImageRestrictions(
        id,
        get().documents[id].templateVersion,
        path,
      );
      if (limits.slot === "gallery") {
        const index = path.slice(limits.fieldPath.length + 1).split(".")[0];
        if (/^\d+$/.test(index) && Number(index) >= limits.maxCount) {
          toast.validation("photoCountExceeded");
          return false;
        }
      }
      requests.get(requestKey)?.controller?.abort();
      const token = { controller: new AbortController() };
      requests.set(requestKey, token);
      const updateMeta = (patch) =>
        set((state) => ({
          documents: {
            ...state.documents,
            [id]: { ...state.documents[id], ...patch(state.documents[id]) },
          },
        }));
      updateMeta((doc) => ({
        pending: { ...doc.pending, [key]: true },
        mediaErrors: omitErrors(doc.mediaErrors, key),
      }));
      const loading = toast.loading("optimizingPhoto", { id: requestKey });
      const result = await prepareLocalMedia(file, kind, {
        crop,
        limits,
        signal: token.controller.signal,
      });
      toast.dismiss(loading);
      if (disposed || requests.get(requestKey) !== token) {
        if (result.url) URL.revokeObjectURL(result.url);
        return false;
      }
      requests.delete(requestKey);
      updateMeta((doc) => ({ pending: omitErrors(doc.pending, key) }));
      if (result.cancelled) return false;
      if (result.error) {
        updateMeta((doc) => ({
          mediaErrors: { ...doc.mediaErrors, [key]: result.error },
        }));
        toast.validation(result.error, { id: requestKey });
        return false;
      }
      objectUrls.add(result.url);
      media.set(result.url, {
        id: createItemId(),
        file: result.file,
        kind,
        name: "photo.webp",
        width: result.width,
        height: result.height,
      });
      write(id, scope, path, result.url);
      toast.success("photoReady", { id: requestKey });
      await saveDocument(id);
      return true;
    },
    async cropMedia(scope, path, crop) {
      if (!crop) return false;
      if (crop.x === 0 && crop.y === 0 && crop.width === 1 && crop.height === 1)
        return true;
      const doc = get().documents[get().templateId];
      const source = getFieldValue(doc[scope], path);
      const asset = media.get(source);
      if (!asset || asset.kind !== "image") return false;
      return get().uploadMedia(scope, path, asset.file, "image", crop);
    },
    async uploadGallery(scope, path, files) {
      const id = get().templateId,
        doc = get().documents[id];
      const template = getInvitationTemplate(id),
        field = findField(template.schema, scope, path);
      const limits = getImageRestrictions(id, template.version, path);
      const selected = Array.from(files ?? []);
      if (
        field?.type !== "gallery" ||
        !selected.length ||
        selected.length >
          Math.min(limits.maxCount, field.maxItems ?? limits.maxCount)
      ) {
        toast.validation("photoCountExceeded");
        return false;
      }
      const key = fieldKey(scope, path),
        requestKey = `${id}|${key}`;
      invalidate(requestKey);
      const token = { controller: new AbortController() };
      requests.set(requestKey, token);
      const patch = (values) =>
        set((state) =>
          state.documents[id]?.draftId !== doc.draftId
            ? {}
            : {
                documents: {
                  ...state.documents,
                  [id]: {
                    ...state.documents[id],
                    ...values(state.documents[id]),
                  },
                },
              },
        );
      patch((current) => ({
        pending: { ...omitErrors(current.pending, key), [key]: true },
        mediaErrors: omitErrors(current.mediaErrors, key),
      }));
      const loading = toast.loading("optimizingPhoto", { id: requestKey }),
        prepared = [];
      try {
        for (const file of selected) {
          const result = await prepareLocalMedia(file, "image", {
            limits,
            signal: token.controller.signal,
          });
          if (result.url) prepared.push(result);
          if (
            result.error ||
            result.cancelled ||
            disposed ||
            requests.get(requestKey) !== token
          )
            throw new Error("Photo processing cancelled or failed");
        }
        if (get().documents[id]?.draftId !== doc.draftId)
          throw new Error("Photo processing cancelled");
        const items = prepared.map((result) => {
          const item = createRepeatableItem(field, createItemId());
          objectUrls.add(result.url);
          media.set(result.url, {
            id: createItemId(),
            file: result.file,
            kind: "image",
            name: "photo.webp",
            width: result.width,
            height: result.height,
          });
          return { ...item, id: createItemId(), src: result.url };
        });
        patch((current) => ({ pending: omitErrors(current.pending, key) }));
        write(id, scope, path, items);
        toast.success("photoReady", { id: requestKey });
        await saveDocument(id);
        return true;
      } catch {
        prepared.forEach((result) => URL.revokeObjectURL(result.url));
        if (requests.get(requestKey) === token) {
          patch((current) => ({
            pending: omitErrors(current.pending, key),
            mediaErrors: {
              ...current.mediaErrors,
              [key]: "photoProcessingFailed",
            },
          }));
          toast.validation("photoProcessingFailed", { id: requestKey });
        }
        return false;
      } finally {
        toast.dismiss(loading);
        if (requests.get(requestKey) === token) requests.delete(requestKey);
      }
    },
    resetField(scope, path) {
      historyGroup = null;
      const id = get().templateId;
      const doc = get().documents[id];
      const field = findField(getInvitationTemplate(id).schema, scope, path);
      if (!field || field.readOnly) return;
      const value =
        scope === "appearance" && path.startsWith("paletteOverrides.")
          ? undefined
          : defaultAt(doc, scope, path, field);
      if (field.type === "palette") get().choosePalette(value);
      else write(id, scope, path, value);
      toast.success("studioFieldReset");
    },
    requestReset(request) {
      set({ resetRequest: { ...request, templateId: get().templateId } });
    },
    cancelReset() {
      set({ resetRequest: null });
    },
    confirmReset() {
      historyGroup = null;
      const request = get().resetRequest;
      if (!request || request.templateId !== get().templateId) return;
      const id = get().templateId;
      if (request.kind === "invitation") {
        for (const key of requests.keys())
          if (key.startsWith(`${id}|`)) {
            requests.get(key)?.controller?.abort();
            requests.delete(key);
          }
        const previous = get().documents[id];
        const doc = record(previous, {
          ...createDocument(getInvitationTemplate(id)),
          draftId: previous.draftId,
          createdAt: previous.createdAt,
          lastSavedAt: previous.lastSavedAt,
          name: previous.name,
          ownerUid: previous.ownerUid,
          storageRevision: previous.storageRevision,
        });
        set((state) => ({
          documents: { ...state.documents, [id]: doc },
          resetRequest: null,
        }));
        toast.success("studioInvitationReset");
      } else {
        const before = get().documents[id];
        get().resetField(request.scope, request.path);
        if (
          request.sectionId &&
          Object.hasOwn(
            getInvitationTemplate(id).config.sections,
            request.sectionId,
          )
        )
          write(
            id,
            "appearance",
            `sections.${request.sectionId}`,
            getInvitationTemplate(id).config.sections[request.sectionId],
          );
        const current = get().documents[id];
        set((state) => ({
          resetRequest: null,
          documents: {
            ...state.documents,
            [id]: {
              ...current,
              past: [...before.past, snapshot(before)].slice(-50),
            },
          },
        }));
      }
      historyGroup = null;
      cleanupUrls();
    },
    dispose() {
      if (get().ready) void get().flush();
      disposed = true;
      clearTimeout(releaseTimer);
      autosaveTimers.forEach(clearTimeout);
      autosaveTimers.clear();
      cancelMediaRequests();
      setTimeout(() => {
        if (!disposed) return;
        objectUrls.forEach((url) => URL.revokeObjectURL(url));
        objectUrls.clear();
        media.clear();
      }, 0);
    },
    activate() {
      disposed = false;
    },
  }));
  store.subscribe((state, previous) => {
    if (!state.ready || disposed) return;
    for (const [id, doc] of Object.entries(state.documents)) {
      const old = previous.documents[id];
      if (
        doc.dirty &&
        !(state.recoveryAvailable && !previous.ready) &&
        (doc.revision !== old?.revision ||
          doc.draftId !== old?.draftId ||
          (Object.keys(old?.pending ?? {}).length > 0 &&
            Object.keys(doc.pending).length === 0) ||
          !previous.ready)
      ) {
        clearTimeout(autosaveTimers.get(id));
        autosaveTimers.set(
          id,
          setTimeout(() => {
            autosaveTimers.delete(id);
            void saveDocument(id);
          }, 1000),
        );
      }
    }
    if (
      state.templateId !== previous.templateId ||
      state.documents[state.templateId]?.draftId !==
        previous.documents[previous.templateId]?.draftId ||
      !previous.ready
    ) {
      if (state.recoveryAvailable && !previous.ready) return;
      const active = state.documents[state.templateId];
      void draftStorage
        .setActive(active.draftId, localIdentity)
        .catch(() => store.setState({ storageError: true }));
      const url = new URL(window.location.href);
      url.searchParams.set("draft", state.documents[state.templateId].draftId);
      window.history.replaceState(null, "", url);
    }
  });
  return store;
}
