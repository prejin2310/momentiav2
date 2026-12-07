# Informational and legal pages

The web application implements `/about`, `/privacy`, `/terms` and `/refund`.
The existing homepage header/footer and paper components are reused through
`apps/web/components/information/SitePageShell.jsx`. About links to the existing
three invitation demos and uses the existing homepage invitation artwork and
licensed celebration photographs, not representations of a Momentia team.

All headings, descriptions, policy text and review notes live in
`packages/content/src`. Navigation remains in `packages/config/src`.
`LegalPageLayout.jsx` owns the common reading layout; its contents navigation
tracks the current section, highlights it in yellow and collapses on mobile.
The shared Button supports the optional `tone="yellow"` prop without changing
existing button defaults.

## Policy review and publication

No legal policies, support contact or refund conditions have been approved.
The three policy modules retain `status: "awaiting-approved-policy"`, empty
`sections`, and null effective/last-updated dates. Their `reviewSections` cover
the requested topics without establishing refund promises or legal commitments.
Each draft section names the information still needed before publication.

With the web development server running, visit `/privacy`, `/terms` or `/refund`
to see these review drafts. The review timestamp is not an effective date.
Production shows only the document heading, pending dates and a preparation
notice. Unapproved pages also emit noindex metadata. This boundary is enforced
by server rendering, not a client-side switch or public environment flag.

After an authorised review, place the approved wording in `sections` using
`{ id, title, paragraphs, items? }`, supply the true `effectiveDate` and
`lastUpdated` as `YYYY-MM-DD`, and set `status: "approved"`. Review notes are not
rendered in an approved policy. Keep the verified support channel and required
disclosures in the approved copy; never substitute invented contacts.

The approval review must confirm operator identity and applicable jurisdictions;
actual data uses, third parties, browser storage, retention and privacy rights;
account and publishing conditions; pricing and payment flow; refund eligibility,
cancellations, duplicate charges, failed transactions and the request process.
The preview-before-payment flow is an intended model, not a claim that checkout
or publishing is currently implemented.

Tests, builds and browser verification were not run for this phase.
