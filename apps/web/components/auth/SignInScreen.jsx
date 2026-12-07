"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { routesConfig } from "@repo/config";
import { authContent } from "@repo/content";
import { GoogleSignIn } from "@repo/auth";
import { Reveal } from "@repo/ui/animations";
import { ThemeToggle } from "@repo/ui/themes";
import { Brand } from "../home/Brand.jsx";
import { AuthIntroduction } from "./AuthIntroduction.jsx";
import "./auth.css";
export function SignInScreen() {
  return (
    <div className="scrapbook-site auth-page">
      <a className="auth-skip-link" href="#auth-account">
        {authContent.skip}
      </a>
      <header className="auth-header page-container">
        <Brand />
        <div>
          <Link href={routesConfig.web.home} className="auth-back-link">
            <ArrowLeft size={17} aria-hidden="true" />
            <span>{authContent.back}</span>
          </Link>
          <ThemeToggle variant="compact" />
        </div>
      </header>
      <main className="auth-layout page-container">
        <Reveal className="auth-paper-wrap">
          <section
            id="auth-account"
            tabIndex={-1}
            className="auth-paper"
            aria-label={authContent.accountLabel}
            data-enter
          >
            <div className="auth-paper-body">
              <h1>{authContent.signIn.title}</h1>
              <p className="auth-form-description">
                {authContent.signIn.description}
              </p>
              <GoogleSignIn />
              <p className="auth-password-note">{authContent.passwordNote}</p>
              <p className="auth-small-note">{authContent.signIn.note}</p>
            </div>
          </section>
        </Reveal>
        <AuthIntroduction />
      </main>
    </div>
  );
}
