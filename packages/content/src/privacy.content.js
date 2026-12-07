// Review-only copy. Keep sections empty until an approved policy is supplied.
export const privacyContent = {
  status: "awaiting-approved-policy",
  heading: "Privacy Policy",
  description:
    "How personal information and invitation content are handled, and the choices you should have.",
  metadata: {
    title: "Privacy Policy | Momentia",
    description:
      "Information about privacy, invitation content and personal data at Momentia.",
  },
  effectiveDate: null,
  lastUpdated: null,
  draftUpdated: "2026-12-07",
  sections: [],
  reviewSections: [
    {
      id: "local-drafts",
      title: "Your moments. Your privacy.",
      paragraphs: [
        "Unpublished invitation drafts and photos in Studio are saved locally in your browser and device. Editing, previewing and signing in do not synchronize them to our servers. Account identity is processed separately. Future publishing will upload invitation content only after authorized server-side payment verification; payments and publishing are not available yet.",
        "Clearing browser site data, storage eviction or losing access to this browser can permanently remove drafts. Guest drafts remain available to others using the same browser profile, including after sign-out. Use separate browser profiles on shared devices. Signing in does not claim or back up guest drafts.",
        "You can export a portable backup containing personal invitation details and media, then import it as a new local draft. Backup files are not encrypted by Studio. Store them privately and share them deliberately. Website account pages link to Studio and cannot read its local drafts across different origins.",
      ],
      review:
        "Phase 05E technical disclosure for legal review. Confirm final operator, retention and backup disclosures before approving the policy. Do not treat local account filtering as encryption or a secure shared-device vault.",
    },
    {
      id: "information",
      title: "Information you provide",
      paragraphs: [
        "Creating an account or an invitation can involve names, contact details, event information, photographs and messages. Guest details may also be included in customer content. Only share information you have permission to use.",
      ],
      review:
        "Confirm the operator identity, exact information collected, purposes and applicable legal bases, including any information collected from guests.",
    },
    {
      id: "usage",
      title: "How information is used",
      paragraphs: [
        "Account information and invitation content are relevant to providing access, displaying invitations and responding to requests. Any use for marketing or analytics needs to be described separately from the core invitation service.",
      ],
      review:
        "Confirm actual uses, consent choices, communications and whether any automated decision-making occurs. Do not claim uses that are not implemented.",
    },
    {
      id: "uploads",
      title: "Photographs and uploaded content",
      paragraphs: [
        "Photographs, audio and written messages can identify you or other people. Consider permission from the people shown and avoid uploading information you do not want included in an invitation.",
      ],
      review:
        "Confirm upload processing, access controls, handling of children's information and any moderation or content-processing practices.",
    },
    {
      id: "visibility",
      title: "Invitation visibility",
      paragraphs: [
        "An invitation shared by a link can be opened and forwarded by its recipients. Names, dates, venues, photographs and directions may therefore reach people beyond the original guest list. Review the content before sharing it.",
      ],
      review:
        "Confirm default visibility, search-engine indexing, any access restrictions, link removal and what happens to previously shared copies.",
    },
    {
      id: "cookies",
      title: "Cookies and browser preferences",
      paragraphs: [
        "Browser storage may be used for preferences such as your selected colour theme. Account access may also require session information. Optional measurement or advertising tools, if used, need their own clear disclosure and choices.",
      ],
      review:
        "Complete an inventory of actual cookies and storage, purposes, providers and lifetimes. Confirm consent and preference controls where required.",
    },
    {
      id: "services",
      title: "Third-party services",
      paragraphs: [
        "Signing in, completing a payment or opening an external maps link may involve another service. External services can handle information under their own privacy notices.",
      ],
      review:
        "Confirm active service categories and providers, information shared, international transfers and applicable safeguards. Describe customer-facing processing without disclosing internal architecture.",
    },
    {
      id: "retention",
      title: "Retention and deletion",
      paragraphs: [
        "Published invitation access is designed to end seven calendar days after the final scheduled event date in the configured event timezone. Server access checks enforce the cutoff independently of cleanup. Deleting customer photos and personal invitation content is prepared for a future scheduled cleanup process; automatic cloud deletion is not running yet. Shared music is retained separately. Local Studio drafts remain on the device until you delete them or browser storage is cleared or evicted.",
        "Account records, invitation content, payment records and support messages can require different retention periods. Deleting an invitation also needs to be distinguished from deleting an account or removing copies held by recipients.",
      ],
      review:
        "Approve retention periods or criteria, deletion steps, backup handling, legal recordkeeping and the request channel. Do not promise immediate or complete deletion without verification.",
    },
    {
      id: "rights",
      title: "Privacy choices and rights",
      paragraphs: [
        "Depending on applicable law, people may have rights to access, correct or delete information, object to certain uses or withdraw consent. The published policy needs to explain how to make a request and raise a concern.",
      ],
      review:
        "Confirm applicable jurisdictions, identity verification, the privacy contact, complaint routes and any required response periods before publication.",
    },
    {
      id: "updates",
      title: "Policy updates and contact",
      paragraphs: [
        "The final policy should show its effective date and explain how material changes are communicated. A verified contact channel is needed for privacy questions and requests.",
      ],
      review:
        "Supply approved contact details, effective date and the update-notification process.",
    },
  ],
};
