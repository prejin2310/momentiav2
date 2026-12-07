import {
  migrateDraft,
  draftSchemaVersion,
  draftVisible,
  draftName,
  failDraft,
} from "./draft-schema.js";
import { createItemId } from "./item-id.js";

/** The existing Studio database remains the single local persistence authority. */
const databaseName = "momentia-studio";
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      for (const name of ["drafts", "assets", "settings"])
        if (!request.result.objectStoreNames.contains(name))
          request.result.createObjectStore(
            name,
            name === "settings" ? undefined : { keyPath: "id" },
          );
    };
    request.onsuccess = () => {
      if (blocked) {
        request.result.close();
        return;
      }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Storage unavailable"));
    };
  });
}
async function transaction(stores, mode, operation) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(stores, mode);
    let result, failure;
    const abort = (error) => {
      failure = error;
      tx.abort();
    };
    const guard = (callback) => (event) => {
      try {
        callback(event);
      } catch (error) {
        abort(error);
      }
    };
    tx.oncomplete = () => {
      database.close();
      resolve(result);
    };
    tx.onerror = tx.onabort = () => {
      database.close();
      reject(failure ?? tx.error ?? new Error("Storage failed"));
    };
    try {
      operation(
        tx,
        (value) => {
          result = value;
        },
        guard,
        abort,
      );
    } catch (error) {
      abort(error);
    }
  });
}
const activeKey = (uid) => (uid ? `activeDraft:${uid}` : "activeDraft");
const checkAccess = (draft, uid) => {
  if (!draftVisible(draft, uid)) failDraft("private");
};
function prune(tx, candidates, drafts) {
  // A future/unknown record may use media we cannot interpret. Leave files in
  // place rather than guessing and deleting customer data during another save.
  if (
    !Array.isArray(candidates) ||
    drafts.some(
      (draft) =>
        ![0, draftSchemaVersion].includes(draft.schemaVersion ?? 0) ||
        !Array.isArray(draft.assetReferences) ||
        draft.assetReferences.some((id) => typeof id !== "string"),
    )
  )
    return;
  const used = new Set(drafts.flatMap((draft) => draft.assetReferences ?? []));
  for (const assetId of candidates)
    if (!used.has(assetId)) tx.objectStore("assets").delete(assetId);
}
export const draftStorage = {
  /** Compare-and-swap and asset writes share one transaction. Resolution means COMMITTED. */
  save(
    input,
    assets = [],
    expectedRevision = input.storageRevision ?? 0,
    uid = null,
    createOnly = false,
  ) {
    const draft = migrateDraft(input);
    checkAccess(draft, uid);
    return transaction(
      ["drafts", "assets", "settings"],
      "readwrite",
      (tx, done, guard) => {
        const drafts = tx.objectStore("drafts");
        tx.objectStore("settings").get(`deletedDraft:${draft.id}`).onsuccess =
          guard((event) => {
            if (event.target.result) failDraft("deleted");
            drafts.get(draft.id).onsuccess = guard((event) => {
              const previous = event.target.result;
              if (previous) {
                if (createOnly) failDraft("conflict");
                checkAccess(migrateDraft(previous), uid);
              }
              if (
                (previous?.storageRevision ?? 0) !== expectedRevision ||
                (previous && (previous.ownerUid ?? null) !== draft.ownerUid)
              )
                failDraft("conflict");
              if (!previous && expectedRevision !== 0) failDraft("deleted");
              const supplied = new Map(
                assets.map((asset) => [asset.id, asset]),
              );
              for (const assetId of draft.assetReferences) {
                const asset = supplied.get(assetId);
                if (asset) {
                  if (!(asset.file instanceof Blob) || !asset.file.size)
                    failDraft("invalid");
                  tx.objectStore("assets").put(asset);
                } else
                  tx.objectStore("assets").get(assetId).onsuccess = guard(
                    (event) => {
                      if (!event.target.result) failDraft("missingMedia");
                    },
                  );
              }
              const saved = { ...draft, storageRevision: expectedRevision + 1 };
              drafts.put(saved);
              drafts.getAll().onsuccess = guard((event) =>
                prune(tx, previous?.assetReferences ?? [], event.target.result),
              );
              done(saved.storageRevision);
            });
          });
      },
    );
  },
  create(draft, assets = [], uid = null) {
    return this.save(draft, assets, 0, uid, true);
  },
  update(draft, assets = [], uid = null) {
    return this.save(draft, assets, draft.storageRevision, uid);
  },
  /** A tombstone prevents delayed tabs from resurrecting an explicitly deleted draft. */
  remove(id, restoreId = null, uid = null, expectedRevision = null) {
    return transaction(
      ["drafts", "assets", "settings"],
      "readwrite",
      (tx, done, guard) => {
        const drafts = tx.objectStore("drafts"),
          settings = tx.objectStore("settings");
        drafts.getAll().onsuccess = guard((event) => {
          const saved = event.target.result,
            target = saved.find((draft) => draft.id === id);
          if (target) {
            checkAccess(target, uid);
            if (
              expectedRevision !== null &&
              (target.storageRevision ?? 0) !== expectedRevision
            )
              failDraft("conflict");
            prune(
              tx,
              target.assetReferences ?? [],
              saved.filter((draft) => draft.id !== id),
            );
          }
          drafts.delete(id);
          settings.get(activeKey(uid)).onsuccess = guard((event) => {
            if (event.target.result === id) {
              if (restoreId && restoreId !== id)
                settings.put(restoreId, activeKey(uid));
              else settings.delete(activeKey(uid));
            }
          });
          settings.put(true, `deletedDraft:${id}`);
          done(true);
        });
      },
    );
  },
  setActive(id, uid = null) {
    return transaction(["settings"], "readwrite", (tx) =>
      tx.objectStore("settings").put(id, activeKey(uid)),
    );
  },
  active(uid = null) {
    return transaction(["settings"], "readonly", (tx, done) => {
      tx.objectStore("settings").get(activeKey(uid)).onsuccess = (event) =>
        done(event.target.result);
    });
  },
  list(uid = null) {
    return transaction(["drafts"], "readonly", (tx, done) => {
      tx.objectStore("drafts").getAll().onsuccess = (event) =>
        done(
          event.target.result
            .filter((draft) => draftVisible(draft, uid))
            .sort((a, b) =>
              String(b.updatedAt).localeCompare(String(a.updatedAt)),
            ),
        );
    });
  },
  load(id, uid = null) {
    return transaction(["drafts", "assets"], "readonly", (tx, done, guard) => {
      tx.objectStore("drafts").get(id).onsuccess = guard((event) => {
        if (!event.target.result) {
          done(null);
          return;
        }
        const draft = migrateDraft(event.target.result);
        checkAccess(draft, uid);
        const assets = [];
        done({ draft, assets });
        for (const assetId of draft.assetReferences)
          tx.objectStore("assets").get(assetId).onsuccess = guard((event) => {
            if (!event.target.result) failDraft("missingMedia");
            assets.push(event.target.result);
          });
      });
    });
  },
  async duplicate(id, name, uid = null) {
    if (!draftName(name)) failDraft("invalid");
    const loaded = await this.load(id, uid);
    if (!loaded) failDraft("deleted");
    const now = new Date().toISOString();
    const draft = {
      ...loaded.draft,
      id: createItemId(),
      name: name.trim(),
      storageRevision: 0,
      createdAt: now,
      updatedAt: now,
      lastSavedAt: now,
    };
    const revision = await this.create(draft, loaded.assets, uid);
    return { ...draft, storageRevision: revision };
  },
  async rename(id, name, uid = null) {
    if (!draftName(name)) failDraft("invalid");
    const loaded = await this.load(id, uid);
    if (!loaded) failDraft("deleted");
    const now = new Date().toISOString();
    const draft = {
      ...loaded.draft,
      name: name.trim(),
      updatedAt: now,
      lastSavedAt: now,
    };
    const revision = await this.update(draft, [], uid);
    return { ...draft, storageRevision: revision };
  },
};

/** Persist stable references; object URLs exist only while rendering locally. */
export function mapDraftValues(value, map) {
  if (typeof value === "string") return map(value);
  if (Array.isArray(value))
    return value.map((item) => mapDraftValues(item, map));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        mapDraftValues(item, map),
      ]),
    );
  return value;
}
