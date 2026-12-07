"use client";
import { useAuth } from "@repo/auth";
import { signInPath } from "@repo/auth/navigation";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button, Modal, BottomSheet } from "@repo/ui/components";
import { studioConfig } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import {
  EditorProvider,
  useStudioEditor,
} from "../../store/EditorProvider.jsx";
import { getContentGroups } from "../../lib/studio-schema.js";
import { draftVisible } from "../../lib/draft-schema.js";
import { useStudioGuide } from "../../hooks/useStudioGuide.js";
import { StudioGuideWelcome, StudioGuideCard } from "./StudioGuide.jsx";
import { useEditorLifecycle } from "../../hooks/useEditorLifecycle.js";
import { ResetDialog } from "./ResetDialog.jsx";
import { StudioToolbar } from "./StudioToolbar.jsx";
import { ToolNavigation } from "./ToolNavigation.jsx";
import { SectionNavigation } from "./SectionNavigation.jsx";
import { StudioInspector } from "./StudioInspector.jsx";
import { StudioCanvas } from "./StudioCanvas.jsx";
import { DraftManager } from "./DraftManager.jsx";
import { ValidationSummary } from "./ValidationSummary.jsx";
import { DeviceControls } from "./DeviceControls.jsx";

export function Studio({ initialTemplateId }) {
  return (
    <EditorProvider initialTemplateId={initialTemplateId}>
      <StudioWorkspace />
    </EditorProvider>
  );
}

function StudioWorkspace() {
  const editor = useStudioEditor();
  const auth = useAuth();
  const guide = useStudioGuide(editor.ready);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [invalidField, setInvalidField] = useState(null);
  const [validationOpen, setValidationOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState(
    studioConfig.defaultDevice,
  );
  const [previewZoom, setPreviewZoom] = useState(100);
  const [tool, setTool] = useState("content");
  const [section, setSection] = useState(studioConfig.defaultSection);
  const [device, setDevice] = useState(studioConfig.defaultDevice);
  const [zoom, setZoom] = useState(studioConfig.defaultZoom);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mobileEditing, setMobileEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [continueOpen, setContinueOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (
      !editor.ready ||
      new URLSearchParams(window.location.search).get("drafts") !== "local"
    )
      return;
    let cancelled = false;
    void editor.listDrafts().then((items) => {
      if (!cancelled) {
        setDrafts(items);
        setDraftsOpen(true);
      }
    });
    const url = new URL(window.location.href);
    url.searchParams.delete("drafts");
    window.history.replaceState(null, "", url);
    return () => {
      cancelled = true;
    };
  }, [editor.ready, editor.listDrafts]);
  useEffect(() => {
    const media = matchMedia("(min-width: 1024px)");
    const close = () => {
      if (media.matches) setSheetOpen(false);
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const handleKeyboard = useEditorLifecycle(editor);
  async function refreshDrafts() {
    setDrafts(await editor.listDrafts());
  }
  async function openDrafts() {
    await refreshDrafts();
    setDraftsOpen(true);
  }
  async function continueInvitation() {
    if (!editor.validate()) {
      setValidationOpen(true);
      return;
    }
    if (auth.loading) return;
    if (!auth.user) {
      if (!(await editor.flush())) return;
      window.location.assign(
        signInPath(
          window.location.pathname +
            window.location.search +
            window.location.hash,
        ),
      );
      return;
    }
    setContinueOpen(true);
  }
  function goToError(key) {
    setValidationOpen(false);
    setPreview(false);
    setInvalidField(key);
    setTool("validation");
    setMobileEditing(true);
    if (!matchMedia("(min-width: 1024px)").matches) setSheetOpen(true);
    setTimeout(() => {
      const roots = [...document.querySelectorAll("[data-field-key]")];
      const root = roots.find(
        (node) => node.dataset.fieldKey === key && node.getClientRects().length,
      );
      if (!root) return;
      root.querySelectorAll("details").forEach((node) => {
        node.open = true;
      });
      root.scrollIntoView({ block: "center" });
      root.querySelector("input, textarea, select, button")?.focus();
    }, 100);
  }
  function selectTemplate(id) {
    editor.selectTemplate(id);
    setSection(studioConfig.defaultSection);
    setZoom(100);
  }
  function selectSection(id) {
    setSection(id);
    setTool("content");
    setMobileEditing(true);
  }
  function selectTool(id, mobile = false) {
    setTool(id);
    setMobileEditing(id !== "content");
    if (mobile) setSheetOpen(true);
  }
  function guideTo(index) {
    const step = copy.guide.steps[index];
    if (!step) {
      guide.finish();
      return;
    }
    guide.dismiss();
    guide.setStep(index);
    if (step.tool === "preview") {
      setSheetOpen(false);
      setPreviewDevice(device);
      setPreviewZoom(100);
      setPreview(true);
    } else {
      setPreview(false);
      setTool(step.tool);
      if (step.tool === "content") setSection(studioConfig.defaultSection);
      setMobileEditing(true);
      if (!matchMedia("(min-width: 1024px)").matches) setSheetOpen(true);
    }
  }
  function replayGuide() {
    setSheetOpen(false);
    guide.replay();
  }
  const guideCard = guide.step !== null && (
    <StudioGuideCard
      step={guide.step}
      onNext={() => guideTo(guide.step + 1)}
      onBack={() => guideTo(guide.step - 1)}
      onClose={guide.finish}
    />
  );
  function reorder(id, target) {
    editor.reorder(id, target);
    setAnnouncement(copy.navigation.changed);
  }
  const navigation = (compact = false) => (
    <SectionNavigation
      compact={compact}
      template={editor.template}
      appearance={editor.appearance}
      selected={section}
      onSelect={selectSection}
      onToggle={(id) =>
        editor.change(
          "appearance",
          `sections.${id}`,
          !editor.appearance.sections[id],
        )
      }
      onReorder={reorder}
    />
  );
  const inspector = (compact = false) => (
    <StudioInspector
      compact={compact}
      tool={tool}
      section={section}
      editor={editor}
      onTemplate={selectTemplate}
      invalidField={invalidField}
      onGuide={replayGuide}
    />
  );
  if (!editor.ready)
    return (
      <div className="studio-recovery" role="status">
        {copy.persistence.loading}
      </div>
    );
  return (
    <div className="studio-app" data-enter onKeyDown={handleKeyboard}>
      <h1 className="studio-sr-only">{copy.title}</h1>
      <a className="studio-skip" href="#invitation-canvas">
        {copy.skip}
      </a>
      <StudioToolbar
        editor={editor}
        onDrafts={openDrafts}
        device={device}
        onDevice={setDevice}
        onPreview={() => {
          editor.breakHistoryGroup();
          setPreviewDevice(device);
          setPreviewZoom(100);
          setPreview(true);
        }}
        onContinue={continueInvitation}
      />
      {(editor.storageError || editor.recoveryAvailable) && (
        <div className="studio-storage-warning" role="alert">
          {copy.persistence.unavailable}
          {editor.recoveryAvailable && (
            <Button variant="outline" onClick={editor.retryRecovery}>
              {copy.persistence.retryRecovery}
            </Button>
          )}
          <Button variant="ghost" onClick={openDrafts}>
            {copy.persistence.drafts}
          </Button>
        </div>
      )}
      {editor.saveError && (
        <div className="studio-storage-warning" role="alert">
          {copy.persistence[editor.saveError] ?? copy.persistence.unavailable}
          <Button variant="outline" onClick={openDrafts}>
            {copy.persistence.drafts}
          </Button>
        </div>
      )}
      <div className="studio-workspace">
        <ToolNavigation active={tool} onSelect={selectTool} />
        <aside
          className="studio-left-sidebar"
          aria-label={copy.navigation.title}
        >
          {navigation()}
        </aside>
        <main className="studio-main">
          {!preview && (
            <StudioCanvas
              editor={editor}
              device={device}
              zoom={zoom}
              onZoom={setZoom}
            />
          )}
        </main>
        <aside
          className="studio-right-sidebar"
          aria-label={copy.navigation.edit}
        >
          {guideCard}
          {inspector()}
        </aside>
      </div>
      <footer className="studio-status-bar">
        <span>
          <i />
          {copy.inspector.local}
        </span>
        <span>
          {copy.inspector.footer}
          <ChevronRight size={12} aria-hidden="true" />
        </span>
      </footer>
      <ToolNavigation
        mobile
        active={tool}
        expanded={sheetOpen}
        onSelect={(id) => selectTool(id, true)}
      />
      <BottomSheet
        contentKey={`${tool}-${section}-${mobileEditing}-${editor.templateId}`}
        fixedHeight
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={
          tool === "content" && mobileEditing
            ? (copy.inspector.sectionLabels[section] ??
              getContentGroups(editor.template, editor.appearance.locale)[
                section
              ]?.label ??
              copy.inspector.section)
            : (studioConfig.tools.find((item) => item.id === tool)?.label ??
              copy.persistence.invalid)
        }
        closeLabel={copy.navigation.close}
        onBack={
          tool === "content" && mobileEditing
            ? () => setMobileEditing(false)
            : undefined
        }
        backLabel={copy.navigation.sections}
        className="studio-customization-sheet"
      >
        {guideCard}
        <div
          key={`${tool}-${section}-${mobileEditing}-${editor.templateId}`}
          className="studio-sheet-content"
        >
          {tool === "content" && !mobileEditing
            ? navigation(true)
            : inspector(true)}
        </div>
      </BottomSheet>
      <Modal
        open={preview}
        onClose={() => setPreview(false)}
        title={copy.preview.title}
        closeLabel={copy.preview.back}
        className="studio-preview-modal"
      >
        <div className="studio-preview-modal-toolbar">
          <span>{copy.preview.description}</span>
          <DeviceControls device={previewDevice} onChange={setPreviewDevice} />
          <Button variant="outline" onClick={() => setPreview(false)}>
            {copy.preview.back}
          </Button>
          <Button onClick={continueInvitation}>{copy.toolbar.continue}</Button>
        </div>
        {copy.guide.steps[guide.step]?.tool === "preview" && guideCard}
        {preview && (
          <StudioCanvas
            editor={editor}
            device={previewDevice}
            zoom={previewZoom}
            onZoom={setPreviewZoom}
            fullPreview
          />
        )}
      </Modal>
      <DraftManager
        key={auth.user?.uid ?? "guest"}
        open={draftsOpen}
        onClose={() => setDraftsOpen(false)}
        editor={editor}
        drafts={drafts.filter((draft) =>
          draftVisible(draft, auth.user?.uid ?? null),
        )}
        onRefresh={refreshDrafts}
      />
      <Modal
        open={validationOpen}
        onClose={() => setValidationOpen(false)}
        title={copy.persistence.invalid}
        closeLabel={copy.navigation.close}
      >
        <ValidationSummary editor={editor} onSelect={goToError} />
      </Modal>
      <Modal
        open={continueOpen}
        onClose={() => setContinueOpen(false)}
        title={copy.continue.title}
        closeLabel={copy.continue.action}
        className="studio-continue-modal"
      >
        <p>{copy.continue.description}</p>
        <p className="studio-field-hint">{copy.continue.note}</p>
        <Button onClick={() => setContinueOpen(false)}>
          {copy.continue.action}
        </Button>
      </Modal>
      <div className="studio-sr-only" role="status">
        {announcement}
      </div>
      <StudioGuideWelcome
        open={guide.welcomeOpen && editor.ready}
        onClose={guide.dismiss}
        onStart={() => guideTo(0)}
      />
      <ResetDialog />
    </div>
  );
}
