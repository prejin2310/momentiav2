import { handleMusicRequest } from "../../../lib/music-library.server.js";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request) {
  return handleMusicRequest(request);
}
