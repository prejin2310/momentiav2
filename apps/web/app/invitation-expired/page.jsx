import { ExpiredInvitation } from "@repo/ui/components";
import { invitationContent } from "@repo/content";

export const dynamic = "force-dynamic";
export const metadata = {
  ...invitationContent.expired.metadata,
  robots: { index: false, follow: false, nocache: true },
};
/** Generic preparation only: no slug/customer lookup or publishing route. */
export default function InvitationExpiredPage() {
  return <ExpiredInvitation {...invitationContent.expired} />;
}
