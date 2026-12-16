import { invitationTemplates } from "@repo/themes";
import { homeConfig, routesConfig } from "@repo/config";
import { homeContent } from "@repo/content";

/** Server-only composition: send catalog data, never template renderers, to the hero. */
export function getCinematicTemplates() {
  const available = homeContent.designs.filter((design) => {
    const template = invitationTemplates[design.id];
    return template && template.config.collection === "Signature Premium" &&
      design.image && routesConfig.web[design.demoRoute];
  });
  const selected = homeConfig.featuredTemplateIds
    .map((id) => available.find((design) => design.id === id))
    .filter(Boolean);
  for (const design of available) {
    if (selected.length >= 2) break;
    if (!selected.some((item) => item.id === design.id)) selected.push(design);
  }
  return selected.slice(0, 2).map((design) => ({
    id: design.id,
    name: invitationTemplates[design.id].name,
    collection: invitationTemplates[design.id].config.collection,
    description: invitationTemplates[design.id].config.description,
    image: design.image,
    href: routesConfig.web[design.demoRoute],
  }));
}
