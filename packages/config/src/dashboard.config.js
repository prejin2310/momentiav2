/** Navigation is code-owned. No draft IDs, tokens or personal data cross origins. */
import { routesConfig } from "./routes.config.js";
export const dashboardConfig = {
  pageSize: 12,
  createHref: "/#designs",
  faqHref: "/#faq",
  apiBase: "/api/dashboard",
  navigation: [
    {
      id: "overview",
      label: "Overview",
      href: routesConfig.web.dashboard,
      icon: "House",
    },
    {
      id: "drafts",
      label: "My Drafts",
      href: routesConfig.web.drafts,
      icon: "NotebookPen",
    },
    {
      id: "invitations",
      label: "Published Invitations",
      href: routesConfig.web.dashboardInvitations,
      icon: "Send",
    },
    {
      id: "orders",
      label: "Orders & Payments",
      href: routesConfig.web.orders,
      icon: "ReceiptText",
    },
    {
      id: "profile",
      label: "My Profile",
      href: routesConfig.web.dashboardProfile,
      icon: "UserRound",
    },
    {
      id: "help",
      label: "Help & Support",
      href: routesConfig.web.support,
      icon: "CircleHelp",
    },
  ],
};
