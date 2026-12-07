"use client";
import { useEffect, useRef } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import {
  Button,
  StyledSelect as Select,
  Checkbox,
  Accordion,
} from "@repo/ui/components";
import { ThemeToggle } from "@repo/ui/themes";
import { DraftPrivacyNotice } from "./DraftPrivacyNotice.jsx";
import { listInvitationTemplates } from "@repo/themes";
import { studioContent as copy } from "@repo/content";
import {
  DynamicFieldRenderer,
  DynamicFields,
} from "../fields/DynamicFieldRenderer.jsx";
import { findField } from "../../lib/field-validation.js";
import { getContentGroups, getPhotoFields } from "../../lib/studio-schema.js";

export function StudioInspector({
  tool,
  section,
  editor,
  onTemplate,
  invalidField,
  onGuide,
  compact = false,
}) {
  const heading = useRef(null);
  const { template, content, appearance } = editor;
  const groups = getContentGroups(template, appearance.locale);
  const group = groups[section];
  const title =
    tool === "validation"
      ? copy.persistence.invalid
      : tool === "content"
        ? (copy.inspector.sectionLabels[section] ??
          group?.label ??
          copy.inspector.section)
        : copy.toolTitles[tool];
  useEffect(() => {
    if (heading.current?.closest("dialog[open]"))
      heading.current.focus({ preventScroll: true });
  }, [tool, section, template.id]);
  const hidden = appearance.sections[section] === false;
  const fields = template.schema.appearance.fields;
  const photos = getPhotoFields(template, appearance.locale, content);
  const optional = Object.values(groups).filter(
    (field) => field.visibleWhen || field.condition,
  );
  const sectionIds = new Set(template.schema.sections.map((item) => item.id));
  const additional = Object.entries(groups).filter(
    ([key, field]) =>
      !sectionIds.has(key) &&
      ![
        "couple",
        "wedding",
        "translations",
        "music",
        "images",
        "demo",
      ].includes(key) &&
      !field.visibleWhen &&
      !field.condition,
  );
  return (
    <div
      className="studio-inspector-content"
      key={tool + section + template.id}
    >
      {!compact && (
        <div className="studio-inspector-heading">
          <h2 tabIndex={-1} ref={heading}>
            {title}
          </h2>
          <p>
            {tool === "content" ? copy.inspector.content : copy.inspector[tool]}
          </p>
        </div>
      )}
      {Object.keys(editor.errors).length > 0 && (
        <p className="studio-validation-notice" role="status">
          {copy.fields.changedPreview}
        </p>
      )}
      {tool === "validation" &&
        invalidField &&
        (() => {
          const [scope, path] = invalidField.split(":");
          const field = findField(template.schema, scope, path);
          return field ? (
            <DynamicFieldRenderer field={{ ...field, path }} scope={scope} />
          ) : null;
        })()}
      {tool === "content" && (
        <>
          {hidden && (
            <div className="studio-hidden-notice">
              <p>{copy.inspector.hidden}</p>
              <Button
                variant="ghost"
                onClick={() =>
                  editor.change("appearance", "sections." + section, true)
                }
              >
                {copy.inspector.show}
                <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
          )}
          {group ? (
            <>
              <DynamicFields field={group} />
              <Button
                className="studio-section-reset"
                variant="outline"
                icon={<RotateCcw size={15} />}
                onClick={() =>
                  editor.requestReset({
                    kind: "section",
                    scope: "content",
                    path: group.path,
                    sectionId: section,
                  })
                }
              >
                {copy.fields.resetSection}
              </Button>
            </>
          ) : (
            <p className="studio-field-hint">{copy.inspector.empty}</p>
          )}
        </>
      )}
      {tool === "appearance" && (
        <>
          <DynamicFieldRenderer field={fields.paletteId} scope="appearance" />
          <DynamicFieldRenderer field={fields.nameOrder} scope="appearance" />
          <Accordion
            variant="settings"
            items={[
              {
                id: "fonts",
                question: copy.inspector.fonts,
                content: (
                  <DynamicFields field={fields.fonts} scope="appearance" />
                ),
              },
              {
                id: "colors",
                question: copy.inspector.colors,
                content: (
                  <DynamicFields
                    field={fields.paletteOverrides}
                    scope="appearance"
                  />
                ),
              },
              {
                id: "decorations",
                question: copy.inspector.decorations,
                content: (
                  <>
                    <DynamicFields
                      field={fields.decorations}
                      scope="appearance"
                    />
                    {optional.map((field) => (
                      <DynamicFieldRenderer key={field.path} field={field} />
                    ))}
                  </>
                ),
              },
            ]}
          />
        </>
      )}
      {tool === "photos" && (
        <>
          <p className="studio-field-hint">{copy.inspector.photoPrivacy}</p>
          {photos.length ? (
            photos.map((field) => (
              <DynamicFieldRenderer key={field.path} field={field} />
            ))
          ) : (
            <p>{copy.inspector.noPhotos}</p>
          )}
        </>
      )}
      {tool === "music" && (
        <>
          <Checkbox
            variant="switch"
            label={copy.inspector.sectionLabels.music}
            checked={appearance.sections.music !== false}
            onChange={(event) =>
              editor.change(
                "appearance",
                "sections.music",
                event.target.checked,
              )
            }
          />
          <DynamicFieldRenderer field={template.schema.content.fields.music} />
        </>
      )}
      {tool === "settings" && (
        <Accordion
          variant="settings"
          defaultOpen="design"
          items={[
            {
              id: "design",
              question: copy.inspector.template,
              content: (
                <>
                  <Select
                    label={copy.inspector.template}
                    value={template.id}
                    onChange={(event) => onTemplate(event.target.value)}
                  >
                    {listInvitationTemplates().map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                  <DynamicFieldRenderer
                    field={fields.locale}
                    scope="appearance"
                  />
                </>
              ),
            },
            {
              id: "motion",
              question: copy.inspector.motion,
              content: (
                <DynamicFields field={fields.motion} scope="appearance" />
              ),
            },
            {
              id: "sections",
              question: copy.navigation.sections,
              content: (
                <>
                  <DynamicFieldRenderer
                    field={fields.sectionOrder}
                    scope="appearance"
                  />
                  <DynamicFields field={fields.sections} scope="appearance" />
                </>
              ),
            },
            ...(additional.length
              ? [
                  {
                    id: "details",
                    question: copy.fields.moreDetails,
                    content: (
                      <>
                        {additional.map(([key, field]) => (
                          <DynamicFieldRenderer key={key} field={field} />
                        ))}
                      </>
                    ),
                  },
                ]
              : []),
            {
              id: "workspace",
              question: copy.inspector.studioScope,
              content: (
                <>
                  <ThemeToggle label={copy.inspector.theme} />
                  <DraftPrivacyNotice />
                  <Button variant="outline" onClick={onGuide}>
                    {copy.guide.replay}
                  </Button>
                  <Button
                    variant="outline"
                    icon={<RotateCcw size={15} />}
                    onClick={() => editor.requestReset({ kind: "invitation" })}
                  >
                    {copy.fields.resetInvitation}
                  </Button>
                </>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
