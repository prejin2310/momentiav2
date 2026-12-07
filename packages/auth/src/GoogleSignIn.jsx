"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { authContent } from "@repo/content";
import { errorMessages } from "@repo/config";
import { Button, Loader } from "@repo/ui/components";
import { useAuth } from "./AuthProvider.jsx";
import { safeReturnTo } from "./navigation.js";

/** Shared sign-in action; returns only to a validated path on the current origin. */
export function GoogleSignIn({ className = "auth-google-action" }) {
  const { user, loading, errorKey, operation, signInGoogle, retry } = useAuth();
  const [destination, setDestination] = useState(null);
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("returnTo");
    setDestination(safeReturnTo(target, "/profile"));
  }, []);
  useEffect(() => {
    if (user && destination) window.location.replace(destination);
  }, [user, destination]);
  return (
    <>
      {errorKey && (
        <div className="auth-error" role="alert">
          <p>{errorMessages[errorKey] ?? errorMessages.authFailed}</p>
          <Button variant="ghost" onClick={retry}>
            {authContent.retry}
          </Button>
        </div>
      )}
      {loading ? (
        <div role="status">
          <Loader />
          {authContent.loading}
        </div>
      ) : (
        <Button
          variant="outline"
          className={className}
          onClick={signInGoogle}
          loading={operation === "google"}
          disabled={Boolean(operation) || Boolean(user)}
        >
          <Image src="/brand/google-g.png" width={20} height={20} alt="" />
          {authContent.signIn.action}
        </Button>
      )}
    </>
  );
}
