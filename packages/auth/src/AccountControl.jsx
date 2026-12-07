"use client";
import { routesConfig } from "@repo/config";
import { authContent } from "@repo/content";
import { AccountMenu, Button } from "@repo/ui/components";
import { useAuth } from "./AuthProvider.jsx";
import { signInPath } from "./navigation.js";

export function AccountControl({ onNavigate, beforeNavigate }) {
  const { user, loading, operation, signOut } = useAuth();
  if (!user)
    return (
      <Button
        variant="ghost"
        size="sm"
        loading={loading}
        onClick={async () => {
          if (beforeNavigate && !(await beforeNavigate())) return;
          const path =
            window.location.pathname +
            window.location.search +
            window.location.hash;
          onNavigate?.();
          window.location.assign(signInPath(path));
        }}
      >
        {authContent.signInLabel}
      </Button>
    );
  return (
    <AccountMenu
      user={user}
      onNavigate={async (event) => {
        if (beforeNavigate) {
          event.preventDefault();
          const href = event.currentTarget.href;
          if (await beforeNavigate()) window.location.assign(href);
        }
        onNavigate?.();
      }}
      onSignOut={async () => {
        if (beforeNavigate && !(await beforeNavigate())) return;
        await signOut();
      }}
      busy={operation === "signOut"}
      labels={{
        account: authContent.accountLabel,
        fallbackName: authContent.accountLabel,
        signOut: authContent.signOut,
      }}
      items={[
        { href: routesConfig.web.dashboard, label: authContent.dashboardLabel },
        {
          href: routesConfig.web.invitations,
          label: authContent.invitationsLabel,
        },
        { href: routesConfig.web.profile, label: authContent.profileLabel },
      ]}
    />
  );
}
