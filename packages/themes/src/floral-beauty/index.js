import { FloralBeauty } from "./FloralBeauty.jsx";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { schema } from "./schema.js";
import { palettes } from "./palettes.js";
import { styles } from "./styles.js";

export const floralBeautyTemplate = {
  id: config.id,
  name: config.name,
  version: config.version,
  schemaVersion: config.schemaVersion,
  contentVersion: config.contentVersion,
  Component: FloralBeauty,
  config,
  defaultContent,
  schema,
  palettes,
  styles,
};
