"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  NotebookPen,
  Send,
  ReceiptText,
  UserRound,
  CircleHelp,
  LogOut,
  Menu,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@repo/auth";
import { dashboardConfig, routesConfig } from "@repo/config";
import { dashboardContent as copy } from "@repo/content";
import { Button, Modal, ProfileAvatar } from "@repo/ui/components";
import { ThemeToggle } from "@repo/ui/themes";
import { Brand } from "../home/Brand.jsx";
const icons = { House, NotebookPen, Send, ReceiptText, UserRound, CircleHelp };

export function DashboardShell({ user, children }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const { signOut, operation } = useAuth();
  useEffect(() => {
    const media = matchMedia("(min-width: 1024px)");
    const close = () => {
      if (media.matches) setMenu(false);
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const navigation = (
    <nav aria-label={copy.navigation}>
      {dashboardConfig.navigation.map((item) => {
        const Icon = icons[item.icon];
        const active = pathname === item.href;
        return (
          <Link
            prefetch={false}
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setMenu(false)}
          >
            <Icon size={19} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
  const signOutButton = (
    <Button
      appearance="paper"
      variant="ghost"
      onClick={() => void signOut()}
      loading={operation === "signOut"}
      icon={<LogOut size={18} />}
    >
      {copy.signOut}
    </Button>
  );
  return (
    <div className="customer-dashboard">
      <a href="#dashboard-main" className="dashboard-skip">
        {copy.skip}
      </a>
      <aside className="dashboard-sidebar">
        <Brand />
        <p className="dashboard-desk-label">{copy.workspace}</p>
        {navigation}
        <div className="dashboard-sidebar-bottom">{signOutButton}</div>
      </aside>
      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <button
            className="icon-button dashboard-menu-toggle"
            type="button"
            aria-label={copy.menu}
            aria-haspopup="dialog"
            aria-expanded={menu}
            onClick={() => setMenu(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <span className="dashboard-topbar-label">{copy.workspace}</span>
          <div className="dashboard-topbar-actions">
            <ThemeToggle variant="menu" />
            <Link
              prefetch={false}
              href={routesConfig.web.dashboardProfile}
              className="dashboard-account"
              aria-label={copy.account}
            >
              <ProfileAvatar seed={user.uid} photoURL={user.photoURL} />
              <span>{user.displayName || copy.profile.title}</span>
            </Link>
          </div>
        </header>
        <main id="dashboard-main" tabIndex={-1} className="dashboard-main">
          {children}
        </main>
        <footer className="dashboard-footer">
          <span>{copy.privacy.title}</span>
          <a href={dashboardConfig.createHref}>
            {copy.create}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </footer>
      </div>
      <Modal
        open={menu}
        onClose={() => setMenu(false)}
        title={copy.navigation}
        closeLabel={copy.close}
        className="dashboard-mobile-menu"
      >
        <div className="customer-dashboard dashboard-menu-content">
          {navigation}
          {signOutButton}
        </div>
      </Modal>
    </div>
  );
}
