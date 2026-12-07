import "server-only";
import { traceAuth, safeAuthCode } from "./diagnostics.js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getFirebaseAdmin } from "@repo/firebase/server";
import {
  synchronizeGoogleCustomer,
  createDatabaseRepositories,
  verifyDatabaseSession,
} from "@repo/firebase/database";
import { signInPath } from "./navigation.js";
import { securityConfig, privateResponseHeaders } from "@repo/config";
import {
  assertSameOrigin,
  readBoundedJSON,
  limitServerRequests,
  SecurityError,
  deny,
  securityFailure,
} from "@repo/firebase/security";

const duration = securityConfig.sessionSeconds * 1000;
function cookieName(app) {
  if (!["web", "editor", "admin"].includes(app)) deny();
  return `${process.env.NODE_ENV === "production" ? "__Host-" : ""}momentia-${app}-session`;
}
function options() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: duration / 1000,
  };
}
function googleOnly(token) {
  if (token.firebase?.sign_in_provider !== "google.com")
    throw new Error("Unauthorized");
  return token;
}
function publicUser(token) {
  return {
    uid: token.uid,
    displayName: token.name ?? "",
    email: token.email ?? "",
    photoURL: token.picture ?? null,
  };
}
export async function verifySession(app) {
  const value = (await cookies()).get(cookieName(app))?.value;
  if (!value) return null;
  try {
    // Privilege/status changes take effect on the next server request.
    const { token } = await verifyDatabaseSession(value);
    return token;
  } catch {
    return null;
  }
}
export async function requireSession(app, returnTo = "/") {
  const user = await verifySession(app);
  if (!user) redirect(signInPath(returnTo));
  return publicUser(user);
}
/** Reuse on every protected handler. Page guards never authorize backend operations. */
export async function requireApiSession(app) {
  const token = await verifySession(app);
  if (!token) return null;
  return publicUser(token);
}
/** Node.js server repositories; each method independently verifies this cookie. */
export async function getSessionRepositories(app) {
  return createDatabaseRepositories(await getSessionCookie(app));
}
/** Server-only credential accessor for other verified services. Never serialize
 * the return value into a response, logs, client props or URLs. */
export async function getSessionCookie(app) {
  return (await cookies()).get(cookieName(app))?.value;
}
/** Server-only guards. Permissions are loaded from the current managed profile. */
export async function authorizeSession(app, { admin = false } = {}) {
  let actor;
  try {
    actor = await verifyDatabaseSession(await getSessionCookie(app));
  } catch {
    deny("unauthenticated", 401);
  }
  if (admin && actor.profile.role !== "admin") deny();
  return actor;
}
export function assertResourceOwner(actor, ownerUid) {
  if (
    !actor?.profile ||
    (actor.profile.uid !== ownerUid && actor.profile.role !== "admin")
  )
    deny();
}
export async function requireAdminSession(app, returnTo = "/") {
  const token = await verifySession(app);
  if (!token) redirect(signInPath(returnTo));
  const actor = await authorizeSession(app, { admin: true });
  return publicUser(actor.token);
}
/** Wrap HTTP handlers; services must still verify auth/ownership independently.
 * ownerOf must read ownership from server data, never return a request/body UID.
 */
export function withApiAuthorization(
  app,
  { admin = false, scope = "protected-api", ownerOf } = {},
  handler,
) {
  return async (request, context = {}) => {
    try {
      const mutation = !["GET", "HEAD", "OPTIONS"].includes(request.method);
      if (mutation) assertSameOrigin(request);
      const actor = await authorizeSession(app, { admin });
      if (ownerOf) assertResourceOwner(actor, await ownerOf(actor, context));
      await limitServerRequests(scope, actor.profile.uid, { mutation });
      const response = await handler(request, { ...context, actor });
      const headers = new Headers(response.headers);
      for (const [key, value] of Object.entries(privateResponseHeaders))
        headers.set(key, value);
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch (error) {
      return securityFailure(error);
    }
  };
}
export function createSessionHandlers(app) {
  function json(body, status = 200) {
    return Response.json(body, {
      status,
      headers: privateResponseHeaders,
    });
  }
  function trusted(request) {
    try {
      assertSameOrigin(request);
      return true;
    } catch {
      return false;
    }
  }
  async function clear() {
    (await cookies()).set(cookieName(app), "", { ...options(), maxAge: 0 });
  }
  return {
    async GET() {
      const token = await verifySession(app);
      return token
        ? json({ user: publicUser(token) })
        : json({ error: "sessionExpired" }, 401);
    },
    async POST(request) {
      traceAuth("server.session-start", { method: "POST" });
      if (!trusted(request)) {
        traceAuth("server.session-rejected", {
          stage: "origin-check",
          status: 403,
        });
        return json({ error: "permissionDenied" }, 403);
      }
      let stage = "parse-request";
      try {
        const { idToken } = await readBoundedJSON(request, {
          keys: ["idToken"],
        });
        if (typeof idToken !== "string" || idToken.length > 16000)
          return json({ error: "authFailed" }, 400);
        stage = "admin-initialization";
        const auth = getFirebaseAdmin().auth;
        const verified = googleOnly(await auth.verifyIdToken(idToken, true));
        if (
          !Number.isFinite(verified.auth_time) ||
          Date.now() / 1000 - verified.auth_time > 300
        )
          return json({ error: "sessionExpired" }, 401);
        await limitServerRequests("auth-session", verified.uid, {
          mutation: true,
        });
        traceAuth("server.admin-ready");
        stage = "synchronize-profile";
        const token = await synchronizeGoogleCustomer(idToken);
        traceAuth("server.id-token-verified");
        if (Date.now() / 1000 - token.auth_time > 300)
          return json({ error: "sessionExpired" }, 401);
        stage = "create-cookie";
        const value = await auth.createSessionCookie(idToken, {
          expiresIn: duration,
        });
        stage = "set-cookie";
        (await cookies()).set(cookieName(app), value, options());
        traceAuth("server.session-created", { status: 200 });
        return json({ user: publicUser(token) });
      } catch (error) {
        if (error instanceof SecurityError) return securityFailure(error);
        traceAuth("server.session-failed", {
          stage,
          code: safeAuthCode(error),
        });
        // Classify only known codes; never log SDK messages, tokens or credentials.
        const configurationCodes = [
          "momentia/admin-configuration-missing",
          "momentia/admin-project-mismatch",
          "app/invalid-credential",
          "auth/invalid-credential",
          "auth/insufficient-permission",
        ];
        const credentialCodes = [
          "auth/id-token-expired",
          "auth/id-token-revoked",
          "auth/invalid-id-token",
          "auth/user-disabled",
          "auth/user-not-found",
          "auth/argument-error",
        ];
        const category = configurationCodes.includes(error?.code)
          ? "server-configuration"
          : credentialCodes.includes(error?.code)
            ? "invalid-credential"
            : "session-service";
        if (process.env.NODE_ENV === "development")
          console.warn(`[Momentia auth] Session creation failed: ${category}`);
        return category === "invalid-credential"
          ? json({ error: "authFailed" }, 401)
          : json({ error: "authUnavailable" }, 503);
      }
    },
    async DELETE(request) {
      if (!trusted(request)) return json({ error: "permissionDenied" }, 403);
      const value = (await cookies()).get(cookieName(app))?.value;
      try {
        if (value) {
          const auth = getFirebaseAdmin().auth;
          const token = googleOnly(await auth.verifySessionCookie(value, true));
          await limitServerRequests("auth-signout", token.uid, {
            mutation: true,
          });
          await auth.revokeRefreshTokens(token.uid);
        }
        await clear();
        return json({ signedOut: true });
      } catch (error) {
        if (
          [
            "auth/session-cookie-expired",
            "auth/session-cookie-revoked",
            "auth/invalid-session-cookie",
            "auth/user-disabled",
            "auth/user-not-found",
            "auth/argument-error",
          ].includes(error?.code)
        ) {
          await clear();
          return json({ signedOut: true });
        }
        // Preserve the cookie on transient failure so revocation can be retried.
        return json({ error: "authSignOutFailed" }, 503);
      }
    },
  };
}
