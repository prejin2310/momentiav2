import {
  getInvitationTemplate,
  mergeTemplateData,
  resolveTemplateContent,
} from "@repo/themes";

/** Pure resolver shared by every host. Appearance wins over legacy settings.
 * This is trusted rendering configuration, not a backend validation boundary.
 * Persist {templateId, templateVersion, content, appearance} for future documents.
 */
export function resolveInvitationAppearance({
  templateId,
  templateVersion,
  appearance,
  settings,
}) {
  const template = getInvitationTemplate(templateId, templateVersion);
  if (!template) throw new Error("Unknown invitation template or version.");
  return {
    template,
    appearance: mergeTemplateData(
      mergeTemplateData(template.config, settings),
      appearance,
    ),
  };
}

export function resolveInvitation({
  templateId,
  templateVersion,
  content,
  appearance,
  settings,
}) {
  const { template, appearance: resolvedSettings } =
    resolveInvitationAppearance({
      templateId,
      templateVersion,
      appearance,
      settings,
    });
  return {
    template,
    content: resolveTemplateContent(
      template.defaultContent,
      content,
      resolvedSettings.locale,
    ),
    appearance: resolvedSettings,
  };
}
