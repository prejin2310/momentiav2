import { GoogleSignIn } from "@repo/auth";
import { authContent } from "@repo/content";
export const metadata = authContent.metadata;
export default function SignInPage() {
  return (
    <main className="studio-recovery">
      <section>
        <h1>{authContent.signIn.title}</h1>
        <p>{authContent.signIn.description}</p>
        <GoogleSignIn />
        <p>{authContent.signIn.note}</p>
      </section>
    </main>
  );
}
