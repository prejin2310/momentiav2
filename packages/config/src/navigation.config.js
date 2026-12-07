import { routesConfig } from "./routes.config.js";

export const navigationConfig = {
  primary: [
    { label: "Explore Designs", href: "/#designs" },
    { label: "Occasions", href: "/#occasions" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "About Us", href: routesConfig.web.about },
  ],
  footer: [
    {
      label: "Explore",
      items: [
        { label: "All designs", href: "/#designs" },
        { label: "Browse occasions", href: "/#occasions" },
        { label: "Try the studio", href: "/#customize" },
      ],
    },
    {
      label: "Momentia",
      items: [
        { label: "About us", href: routesConfig.web.about },
        { label: "How it works", href: "/#how-it-works" },
        { label: "Help & FAQs", href: "/#faq" },
      ],
    },
  ],
  legal: [
    {
      label: "Privacy",
      href: routesConfig.web.privacy,
    },
    {
      label: "Terms",
      href: routesConfig.web.terms,
    },
    {
      label: "Refunds",
      href: routesConfig.web.refund,
    },
  ],
  editor: [],
  admin: [],
};
