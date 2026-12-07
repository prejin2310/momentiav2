import "server-only";
import { getSessionCookie } from "@repo/auth/server";
import { createCustomerDashboard } from "@repo/firebase/database";
import { dashboardContent, homeContent } from "@repo/content";

/** Only code-owned design artwork is used, never remote customer thumbnails. */
function decorate(item) {
  const design = homeContent.designs?.find(
    (design) => design.id === item.templateId,
  );
  return {
    ...item,
    publicURL: null,
    templateName: design?.name ?? dashboardContent.unknownTemplate,
    thumbnail:
      item.publicationStatus === "published" ? (design?.image ?? null) : null,
  };
}
export async function readDashboard(resource, options = {}) {
  const service = createCustomerDashboard(await getSessionCookie("web"));
  if (resource === "profile" || resource === "overview")
    return service[resource]();
  if (!["orders", "invitations"].includes(resource))
    throw new Error("Unavailable resource");
  const result = await service[resource](options);
  return { ...result, items: result.items.map(decorate) };
}
/** No vendor exceptions or credential-bearing objects are passed to React. */
export async function loadDashboard(resource, options) {
  try {
    return await readDashboard(resource, options);
  } catch {
    return { error: true };
  }
}
