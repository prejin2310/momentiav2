import { BougainvilleaVilla } from "./BougainvilleaVilla.jsx";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { schema } from "./schema.js";
import { palettes } from "./palettes.js";
import { styles } from "./styles.js";
export const bougainvilleaVillaTemplate = {
  id: config.id,
  name: config.name,
  version: config.version,
  schemaVersion: config.schemaVersion,
  contentVersion: config.contentVersion,
  Component: BougainvilleaVilla,
  config,
  defaultContent,
  schema,
  palettes,
  styles,
};
