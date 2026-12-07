import { authContent } from "@repo/content";
import { SignInScreen } from "../../components/auth/index.js";

export const metadata = authContent.metadata;

export default function SignInPage() {
  return <SignInScreen />;
}
