/** Operational policy, not a legal retention determination or cleanup activation. */
export const retentionConfig = Object.freeze({
  expiresDaysAfterEvent: 7,
  localDrafts: "until-customer-deletion-or-browser-clearing-or-eviction",
  deleteCustomerMedia: true,
  deleteInvitationPersonalContent: true,
  retainAccountingRecords: true,
  deleteSharedMusic: false,
  // Deliberately null until approved for the operator/jurisdictions before launch.
  accountingRetentionDays: null,
  accountRetentionDays: null,
  completedCleanupAuditDays: null,
  backupRetentionDays: null,
  errorLogRetentionDays: null,
  rateCounterRetentionHours: 24,
  cleanup: Object.freeze({
    enabled: false,
    scheduledPhase: "09",
    leaseSeconds: 120,
    batchSize: 20,
    maxBatchSize: 50,
  }),
});
