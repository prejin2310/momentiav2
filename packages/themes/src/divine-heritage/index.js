import { DivineHeritage } from "./DivineHeritage.jsx";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { schema } from "./schema.js";
import { palettes } from "./palettes.js";
import { styles } from "./styles.js";
export const divineHeritageTemplate = {
  id: config.id,
  name: config.name,
  version: config.version,
  schemaVersion: config.schemaVersion,
  contentVersion: config.contentVersion,
  Component: DivineHeritage,
  config,
  defaultContent,
  schema,
  palettes,
  styles,
};
