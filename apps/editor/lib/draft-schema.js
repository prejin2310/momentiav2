import { getInvitationTemplate } from "@repo/themes";
import { studioConfig } from "@repo/config";

export const draftSchemaVersion = 1;
export class DraftError extends Error {
  constructor(code = "storage") {
    super("Local draft operation failed");
    this.name = "DraftError";
    this.code = code;
  }
}
export const failDraft = (code) => {
  throw new DraftError(code);
};
export const draftVisible = (draft, uid = null) =>
  draft.ownerUid === undefined ||
  draft.ownerUid === null ||
  (typeof uid === "string" && draft.ownerUid === uid);
export const draftName = (value) =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.trim().length <= 120 &&
  !/[\u0000-\u001f\u007f]/.test(value);
const iso = (value) =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
const id = (value) =>
  typeof value === "string" && /^[a-zA-Z0-9:_-]{1,160}$/.test(value);

/** Validate bounded plain data before migration or rendering. Never evaluate code. */
export function validateDraftData(value) {
  let nodes = 0;
  const visit = (entry, depth = 0) => {
    if (++nodes > 30000 || depth > 24) failDraft("invalid");
    if (entry === undefined || entry === null || typeof entry === "boolean")
      return;
    if (typeof entry === "number" && Number.isFinite(entry)) return;
    if (typeof entry === "string" && entry.length <= 30000) {
      if (/^(?:blob:|data:|javascript:|vbscript:)/i.test(entry))
        failDraft("invalid");
      return;
    }
    if (Array.isArray(entry) && entry.length <= 500) {
      entry.forEach((item) => visit(item, depth + 1));
      return;
    }
    if (!entry || Object.getPrototypeOf(entry) !== Object.prototype)
      failDraft("invalid");
    for (const [key, item] of Object.entries(entry)) {
      if (
        ["__proto__", "prototype", "constructor"].includes(key) ||
        key.length > 160
      )
        failDraft("invalid");
      visit(item, depth + 1);
    }
  };
  visit(value);
  if (new TextEncoder().encode(JSON.stringify(value)).length > 2_000_000)
    failDraft("invalid");
}

/** Legacy Phase 04D records migrate in memory; no upgrade deletes/replaces drafts.
 * Future versions add explicit sequential migrations; unsupported versions fail closed.
 */
export function migrateDraft(raw) {
  validateDraftData(raw);
  if (
    !raw ||
    !id(raw.id) ||
    !id(raw.templateId) ||
    !(
      (typeof raw.templateVersion === "string" &&
        /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,39}$/.test(raw.templateVersion)) ||
      (Number.isSafeInteger(raw.templateVersion) && raw.templateVersion > 0)
    ) ||
    !iso(raw.createdAt) ||
    !iso(raw.updatedAt) ||
    (raw.lastSavedAt !== undefined &&
      raw.lastSavedAt !== null &&
      !iso(raw.lastSavedAt)) ||
    !Array.isArray(raw.assetReferences) ||
    raw.assetReferences.length > studioConfig.drafts.maxAssets ||
    raw.assetReferences.some((assetId) => !id(assetId)) ||
    new Set(raw.assetReferences).size !== raw.assetReferences.length ||
    !raw.content ||
    Object.getPrototypeOf(raw.content) !== Object.prototype ||
    !raw.appearance ||
    Object.getPrototypeOf(raw.appearance) !== Object.prototype ||
    !raw.sectionVisibility ||
    Object.getPrototypeOf(raw.sectionVisibility) !== Object.prototype ||
    Object.values(raw.sectionVisibility).some(
      (value) => typeof value !== "boolean",
    ) ||
    !Array.isArray(raw.sectionOrder) ||
    raw.sectionOrder.length > 100 ||
    raw.sectionOrder.some((value) => !id(value))
  )
    failDraft("invalid");
  const schemaVersion = raw.schemaVersion ?? 0;
  if (schemaVersion !== 0 && schemaVersion !== draftSchemaVersion)
    failDraft("incompatible");
  if (
    raw.ownerUid !== undefined &&
    raw.ownerUid !== null &&
    (typeof raw.ownerUid !== "string" ||
      !raw.ownerUid ||
      raw.ownerUid.length > 128)
  )
    failDraft("invalid");
  const name =
    raw.name ??
    [raw.content?.couple?.firstName, raw.content?.couple?.secondName]
      .filter(Boolean)
      .join(" & ")
      .slice(0, 120);
  if (typeof name !== "string") failDraft("invalid");
  if (name && !draftName(name)) failDraft("invalid");
  const storageRevision = raw.storageRevision ?? 0;
  if (!Number.isSafeInteger(storageRevision) || storageRevision < 0)
    failDraft("invalid");
  const draft = {
    ...raw,
    schemaVersion: draftSchemaVersion,
    name: name || "",
    ownerUid: raw.ownerUid ?? null,
    storageRevision,
    selectedMusic: raw.selectedMusic ?? raw.content.music ?? null,
    previewThumbnail: raw.previewThumbnail ?? null,
  };
  if (
    draft.previewThumbnail !== null &&
    (typeof draft.previewThumbnail !== "string" ||
      !draft.previewThumbnail.startsWith("studio-asset:"))
  )
    failDraft("invalid");
  const references = new Set();
  const collect = (entry) => {
    if (typeof entry === "string" && entry.startsWith("studio-asset:"))
      references.add(entry.slice(13));
    else if (entry && typeof entry === "object")
      Object.values(entry).forEach(collect);
  };
  collect(draft);
  if (
    [...references].some((assetId) => !draft.assetReferences.includes(assetId))
  )
    failDraft("invalid");
  return draft;
}
export function assertDraftCompatible(draft) {
  const template = getInvitationTemplate(draft.templateId);
  if (!template || String(template.version) !== String(draft.templateVersion))
    failDraft("incompatible");
  return template;
}

/** Configuration outside the editable schema (font stylesheets, design assets,
 * timing infrastructure) always comes from installed template code.
 */
export function editableAppearance(field, value) {
  if (field?.fields)
    return Object.fromEntries(
      Object.entries(field.fields)
        .filter(([key]) => value && Object.hasOwn(value, key))
        .map(([key, child]) => [key, editableAppearance(child, value[key])]),
    );
  if (field?.item && Array.isArray(value))
    return value.map((item) => editableAppearance(field.item, item));
  return value;
}
