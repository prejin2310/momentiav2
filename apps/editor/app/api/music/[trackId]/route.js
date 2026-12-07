import { handleMusicRequest } from "../../../../lib/music-library.server.js";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request, { params }) {
  return handleMusicRequest(request, (await params).trackId);
}
