"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  ArrowUpRight,
  LayoutGrid,
  CalendarHeart,
  Route,
  Users,
  Search,
  ChevronDown,
} from "lucide-react";
import { navigationConfig, homeConfig } from "@repo/config";
import { homeContent } from "@repo/content";
import { Modal, Button } from "@repo/ui/components";
import { ThemeToggle } from "@repo/ui/themes";
import { AccountLink } from "../auth/AccountLink.jsx";
import { Brand } from "./Brand.jsx";
import { TemplateSearch } from "./TemplateSearch.jsx";
import { useHome } from "./HomeProvider.jsx";

const navigationIcons = [LayoutGrid, CalendarHeart, Route, Users];

function NavigationLinks({ activeHref, onSelect, onNavigate }) {
  const { chooseOccasion, setSearchQuery } = useHome();
  return navigationConfig.primary.map((item, index) => {
    const Icon = navigationIcons[index];
    if (item.href === "/#occasions")
      return (
        <details
          className="occasion-dropdown"
          key={item.href}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary
            className="nav-link"
            data-active={activeHref === item.href}
            data-tone={index}
            aria-current={activeHref === item.href ? "location" : undefined}
            onClick={() => onSelect(item.href)}
          >
            <Icon size={18} aria-hidden="true" />
            {item.label}
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div className="occasion-dropdown-panel">
            <a
              href={item.href}
              onClick={(event) => {
                event.currentTarget.closest("details").open = false;
                onSelect(item.href);
                onNavigate?.();
              }}
            >
              {homeContent.labels.all}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            {homeContent.occasions.items.map((occasion) => (
              <a
                key={occasion.id}
                href="/#designs"
                onClick={(event) => {
                  setSearchQuery("");
                  chooseOccasion(occasion.id);
                  event.currentTarget.closest("details").open = false;
                  onNavigate?.();
                }}
              >
                {occasion.label}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </details>
      );
    return (
      <a
        className="nav-link"
        key={item.href}
        href={item.href}
        data-active={activeHref === item.href}
        data-tone={index}
        aria-current={activeHref === item.href ? "location" : undefined}
        onClick={() => {
          onSelect(item.href);
          onNavigate?.();
        }}
      >
        <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
        {item.label}
      </a>
    );
  });
}

export function Header({ cinematic = false }) {
  const { coloursPaused } = useHome();
  const pathname = usePathname();
  const [activeHref, setActiveHref] = useState(
    pathname === "/" ? navigationConfig.primary[0].href : pathname,
  );
  useEffect(() => {
    const syncSelection = () => {
      const href = pathname + window.location.hash;
      const match = navigationConfig.primary.find((item) => item.href === href);
      if (match) setActiveHref(match.href);
      else if (window.location.hash.startsWith("#design-"))
        setActiveHref("/#designs");
      else
        setActiveHref(
          pathname === "/" ? navigationConfig.primary[0].href : pathname,
        );
    };
    syncSelection();
    window.addEventListener("hashchange", syncSelection);
    return () => window.removeEventListener("hashchange", syncSelection);
  }, [pathname]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { labels, search } = homeContent;
  return (
    <header className="site-header">
      <div className="page-container header-inner">
        <a className="skip-link" href="#main-content">
          {labels.skip}
        </a>
        <Brand coloursPaused={coloursPaused} />
        <nav className="desktop-navigation" aria-label={labels.navigation}>
          <NavigationLinks activeHref={activeHref} onSelect={setActiveHref} />
        </nav>
        <div className="header-actions flex items-center">
          <button
            type="button"
            className="icon-button header-search"
            aria-label={search.open}
            onClick={() => setSearchOpen(true)}
          >
            <Search size={20} aria-hidden="true" />
          </button>
          <ThemeToggle variant="toggle" />
          <AccountLink />
          {cinematic && <Button className="cinema-get-started" href={homeConfig.templatesHref}>{labels.getStarted}<ArrowUpRight size={15} aria-hidden="true" /></Button>}
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={labels.menu}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={search.title}
        closeLabel={search.close}
        className="template-search-modal"
      >
        <TemplateSearch onNavigate={() => setSearchOpen(false)} />
      </Modal>
      <Modal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={labels.navigation}
        closeLabel={labels.closeMenu}
        className="mobile-navigation-modal"
      >
        <nav id="mobile-navigation" aria-label={labels.navigation}>
          <NavigationLinks
            activeHref={activeHref}
            onSelect={setActiveHref}
            onNavigate={() => setMenuOpen(false)}
          />
        </nav>
        <TemplateSearch onNavigate={() => setMenuOpen(false)} />
        <div className="mobile-menu-bottom">
          <ThemeToggle variant="toggle" />
          <AccountLink onNavigate={() => setMenuOpen(false)} />
        </div>
      </Modal>
    </header>
  );
}
