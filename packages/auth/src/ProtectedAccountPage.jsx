import "server-only";
import { authContent } from "@repo/content";
import { studioConfig, getStudioDraftsUrl } from "@repo/config";
import { AccountDetails, Button } from "@repo/ui/components";
import { AccountControl } from "./AccountControl.jsx";
import { requireSession } from "./server.js";
export async function ProtectedAccountPage({ app, route }) {
  const user = await requireSession(app, `/${route}`);
  const profile = route === "profile";
  const invitations = ["invitations", "dashboard"].includes(route);
  return (
    <AccountDetails
      user={user}
      title={
        profile
          ? authContent.profileLabel
          : invitations
            ? authContent.invitationsLabel
            : authContent.continueLabel
      }
      description={
        profile
          ? undefined
          : invitations
            ? authContent.invitationsPending
            : authContent.checkoutPending
      }
      labels={{
        account: authContent.accountLabel,
        name: authContent.profile.nameLabel,
        email: authContent.emailLabel,
        continue: authContent.continueLabel,
      }}
      backHref={app === "editor" ? "/" : studioConfig.home}
    >
      <AccountControl />
      {invitations && (
        <>
          <p>{authContent.localDraftsNote}</p>
          <Button href={getStudioDraftsUrl()} variant="outline">
            {authContent.localDraftsLabel}
          </Button>
        </>
      )}
    </AccountDetails>
  );
}
