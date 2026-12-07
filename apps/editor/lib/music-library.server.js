import "server-only";
import { getSessionCookie, withApiAuthorization } from "@repo/auth/server";
import {
  validatedQuery,
  secureJSON,
  SecurityError,
  securityFailure,
} from "@repo/firebase/security";
import {
  createMusicLibrary,
  MediaError,
  getMediaErrorKey,
} from "@repo/storage/server";

const handler = withApiAuthorization(
  "editor",
  { scope: "music-api" },
  async (request, { trackId = null }) => {
    try {
      const params = validatedQuery(request, {
        required: ["templateId", "templateVersion"],
        optional: trackId === null ? ["afterId"] : [],
      });
      const library = createMusicLibrary(await getSessionCookie("editor"));
      if (trackId !== null)
        return await library.preview({
          trackId,
          templateId: params.templateId,
          templateVersion: params.templateVersion,
        });
      return secureJSON(
        await library.list({
          templateId: params.templateId,
          templateVersion: params.templateVersion,
          limit: 50,
          afterId: params.afterId ?? null,
        }),
      );
    } catch (error) {
      if (error instanceof SecurityError) return securityFailure(error);
      const status =
        error instanceof MediaError
          ? ({
              "media/forbidden": 401,
              "media/invalid": 400,
              "media/missing": 404,
              "media/rateLimited": 429,
            }[error.code] ?? 503)
          : 503;
      return secureJSON({ error: getMediaErrorKey(error) }, { status });
    }
  },
);
export async function handleMusicRequest(request, trackId = null) {
  return handler(request, { trackId });
}
