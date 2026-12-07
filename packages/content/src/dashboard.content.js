export const dashboardContent = {
  measuredAt: "Snapshot (UTC)",
  refresh: "Refresh records",
  template: "Template",
  metadata: {
    title: "Your dashboard | Momentia",
    description: "Your invitations, local drafts and account.",
  },
  workspace: "Your celebration desk",
  menu: "Open dashboard navigation",
  close: "Close",
  navigation: "Customer dashboard",
  skip: "Skip to dashboard",
  signOut: "Sign out",
  account: "Your Google account",
  home: "Momentia home",
  create: "Create new invitation",
  continue: "Continue editing in Studio",
  overview: {
    eyebrow: "A little space for your big moments",
    title: "Welcome back",
    fallbackName: "to your space",
    description:
      "Pick up a draft, check an invitation, or begin something worth celebrating.",
  },
  metrics: [
    "Published invitations",
    "Active invitations",
    "Expired invitations",
    "Total invitation views",
  ],
  metricsNote:
    "Totals cover retained published records. Deleted invitations are excluded. View counts are recorded totals, not unique visitors.",
  recentInvitations: "Your latest invitations",
  recentOrders: "Recent orders",
  seeAll: "See all",
  invitations: {
    title: "Published invitations",
    description:
      "The invitations you have shared, and the time they have left.",
    emptyTitle: "Your first invitation starts here.",
    emptyDescription:
      "Published invitations will appear here once publishing is available. In the meantime, make a local draft in Studio.",
    tabs: [
      { id: "active", label: "Active" },
      { id: "expired", label: "Expired" },
      { id: "all", label: "All records" },
    ],
  },
  drafts: {
    title: "My drafts",
    description: "Still yours. Still on your device.",
    heading: "Your drafts live in Studio.",
    body: "Studio keeps your drafts in this browser, on the Studio website. Open your local collection there to see previews, names and last saved dates, or continue editing.",
    originNote:
      "Drafts belong to a browser, device and website address. This dashboard cannot read Studio storage at another address. Signing in does not move your drafts.",
    open: "Open my local drafts",
    backup: "Keep a private backup",
    backupBody:
      "Use Export in Studio to download a .momentia backup. Use Import to restore it as a separate local draft. Backups contain personal details and photos; keep them somewhere private.",
    features: [
      "Resume editing and preview",
      "Rename or duplicate",
      "Delete with confirmation",
      "Export or import a backup",
    ],
  },
  privacy: {
    title: "Your moments. Your privacy.",
    description:
      "Your unpublished invitation content and photos stay on your device until you're ready to publish.",
    warning:
      "Clearing browser site data may permanently delete local drafts. Export a backup before clearing it.",
  },
  orders: {
    title: "Orders & payments",
    description: "Your order history, with every amount in INR.",
    emptyTitle: "No orders to keep track of yet.",
    emptyDescription:
      "Your real orders will appear here. Payments and publishing are not available yet.",
    receipt: "Receipt unavailable",
    receiptNote:
      "Receipts will be available after the payment and receipt services are connected. No receipt has been generated.",
    reference: "Transaction reference",
    noReference: "Not available",
    details: "Order details",
  },
  profile: {
    title: "My profile",
    description: "The Google account behind your celebrations.",
    name: "Display name",
    email: "Email address",
    created: "Account created",
    method: "Sign-in method",
    google: "Google",
    note: "These account details are read-only. Google is the only supported sign-in method.",
  },
  help: {
    title: "Help & support",
    description: "A few useful answers, right where you need them.",
    faq: "Read the frequently asked questions",
    contact: "Email support",
    items: [
      {
        title: "Where are my drafts?",
        body: "Open My Drafts, then open Studio in the same browser and at the same address you used to create them. Different browsers, devices and website addresses have separate storage.",
      },
      {
        title: "How do I keep a backup?",
        body: "Open Drafts in Studio and choose Export. The .momentia file includes the saved invitation and its photos. Import restores a separate copy; it does not replace another draft.",
      },
      {
        title: "When does an invitation expire?",
        body: "Access ends at midnight in the event timezone, seven calendar days after the final scheduled event date. Expired invitation details and photos are unavailable.",
      },
      {
        title: "Can I pay, publish or edit a published invitation?",
        body: "These workflows are still being prepared. You can create, preview, back up and edit local drafts now. No payment or publication is simulated.",
      },
    ],
  },
  unknownTemplate: "Invitation design",
  untitled: "Your invitation",
  expiredName: "Expired invitation",
  privateName: "Unavailable invitation",
  templateArtwork: "Template artwork",
  noPersonalPreview: "Personal previews are unavailable.",
  status: {
    published: "Active",
    expired: "Expired",
    publishing: "Publishing",
    cleanupPending: "Expired · cleanup pending",
    cleanupFailed: "Expired · cleanup pending",
    unlisted: "Unlisted",
    revoked: "Unavailable",
    deleted: "Deleted",
  },
  orderStatuses: {
    created: "Created",
    paid: "Paid",
    fulfilled: "Fulfilled",
    cancelled: "Cancelled",
    refunded: "Refunded",
  },
  paymentStatuses: {
    pending: "Pending",
    authorized: "Authorized",
    captured: "Captured",
    failed: "Failed",
    refunded: "Refunded",
    partially_refunded: "Partially refunded",
  },
  eventDate: "Final event date",
  publishedAt: "Published",
  expiresAt: "Access ends",
  timezone: "Event timezone",
  views: "Total views",
  invitationDetails: "Invitation details",
  analytics: "Invitation analytics",
  viewsNote:
    "Views over time are not recorded yet. No visitor identities are collected by this dashboard.",
  daysRemaining: "Remaining active days",
  expirationNote:
    "Access ends at midnight, seven calendar days after the final scheduled event date, in the event timezone. Scheduled cleanup is not enabled yet.",
  edit: "Edit published invitation",
  editNote:
    "Editing and republishing published invitations are not available yet. Your local drafts remain editable in Studio.",
  view: "View invitation",
  copy: "Copy invitation link",
  whatsapp: "Share via WhatsApp",
  publicPending:
    "Public invitation links will become available when guest delivery and publishing are connected.",
  unavailable: "Unavailable",
  loadMore: "Load more",
  loading: "Loading your space…",
  retry: "Try again",
  error: {
    title: "Your space could not be loaded.",
    description:
      "Please try again in a moment. Your local drafts are still on this device.",
  },
  nothingHere: "There are no invitations in this group.",
  orderId: "Order ID",
  orderDate: "Order date",
  amount: "Amount",
  payment: "Payment",
  orderStatus: "Order status",
};
