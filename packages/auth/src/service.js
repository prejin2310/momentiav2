import { traceAuth, safeAuthCode } from "./diagnostics.js";
import { getFirebaseClientApp } from "@repo/firebase/client";
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  onIdTokenChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";

const services = new WeakMap();

export function createAuthService(config) {
  const auth = getAuth(getFirebaseClientApp(config));
  traceAuth("service.created", {
    reused: services.has(auth),
    currentUserPresent: Boolean(auth.currentUser),
    sameOriginAuthDomain:
      typeof window !== "undefined" &&
      config.authDomain === window.location.host,
  });
  if (services.has(auth)) return services.get(auth);
  let initialization;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const service = {
    initialize() {
      // Strict Mode and provider remounts must share redirect-result consumption.
      traceAuth("initialize.requested", { reused: Boolean(initialization) });
      initialization ??= setPersistence(auth, browserLocalPersistence)
        .then(() => {
          traceAuth("persistence.ready");
          return getRedirectResult(auth);
        })
        .then((result) => {
          traceAuth("redirect.result", {
            resultPresent: Boolean(result),
            currentUserPresent: Boolean(auth.currentUser),
          });
          return result;
        })
        .catch((error) => {
          traceAuth("initialize.failed", { code: safeAuthCode(error) });
          initialization = undefined;
          throw error;
        });
      return initialization;
    },
    observe: (callback, onError) =>
      onIdTokenChanged(
        auth,
        (user) => {
          traceAuth("auth-state.changed", { signedIn: Boolean(user) });
          callback(user);
        },
        (error) => {
          traceAuth("auth-state.failed", { code: safeAuthCode(error) });
          onError?.(error);
        },
      ),
    async signIn({ redirect = false } = {}) {
      traceAuth("sign-in.started", {
        mode: redirect ? "redirect" : "popup",
        inIframe: window.self !== window.top,
        secureContext: window.isSecureContext,
        userGesture: Boolean(navigator.userActivation?.isActive),
      });
      if (redirect) {
        traceAuth("redirect.navigating");
        await signInWithRedirect(auth, provider);
        return null;
      }
      try {
        const started = performance.now();
        const result = await signInWithPopup(auth, provider);
        traceAuth("popup.completed", {
          durationMs: Math.round(performance.now() - started),
          resultPresent: Boolean(result),
          currentUserPresent: Boolean(auth.currentUser),
        });
        return result;
      } catch (error) {
        traceAuth("popup.failed", {
          code: safeAuthCode(error),
          currentUserPresent: Boolean(auth.currentUser),
        });
        if (
          ![
            "auth/popup-blocked",
            "auth/operation-not-supported-in-this-environment",
          ].includes(error.code)
        ) {
          throw error;
        }
        traceAuth("redirect.fallback", { code: safeAuthCode(error) });
        await signInWithRedirect(auth, provider);
        return null;
      }
    },
    signOut: () => signOut(auth),
  };
  services.set(auth, service);
  return service;
}

export async function sessionRequest(method, idToken) {
  let response;
  const started = performance.now();
  traceAuth("session.request", { method });
  try {
    response = await fetch("/api/auth/session", {
      method,
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      headers:
        method === "GET"
          ? {}
          : { "Content-Type": "application/json", "X-Momentia-Auth": "1" },
      ...(method === "POST" ? { body: JSON.stringify({ idToken }) } : {}),
    });
  } catch {
    traceAuth("session.network-failed", {
      method,
      durationMs: Math.round(performance.now() - started),
    });
    const error = new Error("Session network unavailable");
    error.code = "auth/network-request-failed";
    throw error;
  }
  traceAuth("session.response", {
    method,
    status: response.status,
    durationMs: Math.round(performance.now() - started),
  });
  if (method === "GET" && response.status === 401) return null;
  if (!response.ok) {
    const error = new Error("Session unavailable");
    error.code =
      response.status === 429
        ? "auth/too-many-requests"
        : method === "DELETE"
          ? "auth/sign-out-failed"
          : response.status === 401
            ? "auth/session-failed"
            : "auth/configuration-not-found";
    throw error;
  }
  return response.json();
}
