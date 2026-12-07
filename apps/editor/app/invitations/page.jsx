import { ProtectedAccountPage } from "@repo/auth/pages";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default function Page() {
  return <ProtectedAccountPage app="editor" route="invitations" />;
}
