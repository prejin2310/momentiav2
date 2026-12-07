import { draftStorage } from "./draft-storage.js";
import {
  exportLocalDraft,
  importLocalDraft,
  createDraftBackup,
} from "./draft-backup.js";

/** Public local lifecycle facade; reuses Phase 04D's IndexedDB database/adapter.
 * uid only filters future explicitly associated drafts; it never claims guest work.
 */
export const localDrafts = Object.freeze({
  ...draftStorage,
  resume: (id, uid = null) => draftStorage.load(id, uid),
  export: exportLocalDraft,
  exportSnapshot: createDraftBackup,
  import: importLocalDraft,
});
