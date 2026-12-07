"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getAuthErrorKey } from "@repo/firebase/profile";
import { toast } from "@repo/ui/utils";
import { traceAuth, safeAuthCode } from "./diagnostics.js";
import { createAuthService, sessionRequest } from "./service.js";

const Context = createContext(null);
/** Each origin owns its own Firebase persistence and host-only server cookie. */
export function AuthProvider({ config, children }) {
  const [state, setState] = useState({
    user: null,
    loading: true,
    errorKey: null,
  });
  const [operation, setOperation] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const service = useRef(null);
  const busy = useRef(false);
  const syncRef = useRef(null);
  const revision = useRef(0);
  const redirectRetry = useRef(false);
  useEffect(() => {
    let active = true,
      unsubscribe;
    let redirectSignIn = false;
    const fail = (error) => {
      if (active)
        setState({
          user: null,
          loading: false,
          errorKey: getAuthErrorKey(error, "authUnavailable"),
        });
    };
    async function sync(user) {
      if (!active || busy.current) {
        traceAuth("sync.skipped", { busy: busy.current });
        return null;
      }
      const current = ++revision.current;
      try {
        let session = await sessionRequest("GET");
        if (!active || busy.current || revision.current !== current)
          return null;
        if (user && (redirectSignIn || session?.user.uid !== user.uid)) {
          session = await sessionRequest("POST", await user.getIdToken());
          redirectSignIn = false;
        }
        // A verified host cookie may restore UI even when this origin has no Firebase client user.
        if (active && !busy.current && revision.current === current)
          setState({
            user: session?.user ?? null,
            loading: false,
            errorKey: null,
          });
        return session;
      } catch (error) {
        if (!busy.current && revision.current === current) fail(error);
        return null;
      }
    }
    let client;
    try {
      client = createAuthService(config);
      service.current = client;
    } catch (error) {
      fail(error);
      return;
    }
    client
      .initialize()
      .then((result) => {
        if (!active) return;
        // A completed redirect is a new login even if this UID has a valid cookie.
        redirectSignIn = Boolean(result?.user);
        syncRef.current = () => sync(null); // Check revocation/expiry on focus, without silently renewing a revoked session.
        unsubscribe = client.observe(sync, fail);
      })
      .catch(fail);
    const focus = () => {
      traceAuth("window.focus", { busy: busy.current });
      syncRef.current?.();
    };
    window.addEventListener("focus", focus);
    return () => {
      active = false;
      revision.current++;
      unsubscribe?.();
      service.current = null;
      syncRef.current = null;
      window.removeEventListener("focus", focus);
    };
  }, [config, attempt]);

  async function run(name, action) {
    if (busy.current) {
      traceAuth("operation.skipped", { busy: true });
      return null;
    }
    busy.current = true;
    revision.current++;
    setOperation(name);
    setState((value) => ({ ...value, errorKey: null }));
    const notice = toast.loading("working", { id: `auth-${name}` });
    try {
      return await action();
    } catch (error) {
      const incompletePopup =
        name === "google" && error?.code === "auth/popup-closed-by-user";
      if (incompletePopup) redirectRetry.current = true;
      traceAuth("operation.failed", {
        code: safeAuthCode(error),
        redirectRetry: redirectRetry.current,
      });
      const key = incompletePopup
        ? "authPopupIncomplete"
        : getAuthErrorKey(
            error,
            name === "signOut" ? "authSignOutFailed" : "authFailed",
          );
      setState((value) => ({ ...value, errorKey: key, loading: false }));
      toast.error(key);
      return null;
    } finally {
      toast.dismiss(notice);
      busy.current = false;
      setOperation(null);
    }
  }
  function signInGoogle() {
    return run("google", async () => {
      if (!service.current) {
        const error = new Error("Unavailable");
        error.code = "auth/configuration-not-found";
        throw error;
      }
      traceAuth("sign-in.selected", {
        mode: redirectRetry.current ? "redirect" : "popup",
      });
      const result = await service.current.signIn({
        redirect: redirectRetry.current,
      });
      if (!result) return null;
      traceAuth("id-token.requested");
      const idToken = await result.user.getIdToken();
      traceAuth("id-token.ready");
      const session = await sessionRequest("POST", idToken);
      traceAuth("sign-in.completed", { signedIn: Boolean(session.user) });
      redirectRetry.current = false;
      setState({ user: session.user, loading: false, errorKey: null });
      toast.success("signedIn");
      return session.user;
    });
  }
  function signOut() {
    return run("signOut", async () => {
      await sessionRequest("DELETE");
      await service.current?.signOut();
      setState({ user: null, loading: false, errorKey: null });
      toast.success("signedOut");
      window.location.assign("/");
      return true;
    });
  }
  return (
    <Context.Provider
      value={{
        ...state,
        operation,
        signInGoogle,
        signOut,
        retry: () => setAttempt((value) => value + 1),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const context = useContext(Context);
  if (!context) throw new Error("useAuth requires AuthProvider");
  return context;
}
