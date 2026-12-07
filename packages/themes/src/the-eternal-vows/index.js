import { EternalVows } from "./EternalVows.jsx";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";
import { schema } from "./schema.js";
import { styles } from "./styles.js";

export const eternalVowsTemplate = {
  id: config.id,
  name: config.name,
  version: config.version,
  schemaVersion: config.schemaVersion,
  contentVersion: config.contentVersion,
  Component: EternalVows,
  config,
  defaultContent,
  schema,
  palettes,
  styles,
};
