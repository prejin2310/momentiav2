import { createSessionHandlers } from "@repo/auth/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const { GET, POST, DELETE } = createSessionHandlers("editor");
