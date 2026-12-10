import { eternalVowsTemplate } from "./the-eternal-vows/index.js";
import { floralBeautyTemplate } from "./floral-beauty/index.js";
import { royalKeralaTemplate } from "./royal-kerala/index.js";
import { divineHeritageTemplate } from "./divine-heritage/index.js";
import { bougainvilleaVillaTemplate } from "./bougainvillea-villa/index.js";

function freeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

/** Version is part of an invitation's persisted identity. Never silently upgrade.
 * Register future revisions alongside these entries, retaining their original
 * config, schema, defaults, palette, styles and component implementation.
 */
export const invitationTemplateVersions = freeze({
  [bougainvilleaVillaTemplate.id]: {
    [bougainvilleaVillaTemplate.version]: bougainvilleaVillaTemplate,
  },
  [eternalVowsTemplate.id]: {
    [eternalVowsTemplate.version]: eternalVowsTemplate,
  },
  [floralBeautyTemplate.id]: {
    [floralBeautyTemplate.version]: floralBeautyTemplate,
  },
  [royalKeralaTemplate.id]: {
    [royalKeralaTemplate.version]: royalKeralaTemplate,
  },
  [divineHeritageTemplate.id]: {
    [divineHeritageTemplate.version]: divineHeritageTemplate,
  },
});

export const invitationTemplates = freeze(
  Object.fromEntries(
    Object.entries(invitationTemplateVersions).map(([id, versions]) => [
      id,
      versions[
        Object.keys(versions)
          .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
          .at(-1)
      ],
    ]),
  ),
);

/** Omit version for a new demo/draft; saved invitations must pin a version. */
export function getInvitationTemplate(id, version) {
  if (!Object.hasOwn(invitationTemplateVersions, id)) return null;
  if (version === undefined) return invitationTemplates[id];
  const versions = invitationTemplateVersions[id];
  return Object.hasOwn(versions, version) ? versions[version] : null;
}

export function listInvitationTemplates() {
  return Object.values(invitationTemplates).map(
    ({ id, name, version, schemaVersion, contentVersion }) => ({
      id,
      name,
      version,
      schemaVersion,
      contentVersion,
      versions: Object.keys(invitationTemplateVersions[id]).map((value) =>
        /^\d+$/.test(value) ? Number(value) : value,
      ),
    }),
  );
}
