"use client";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useStore } from "zustand";
import { getInvitationTemplate } from "@repo/themes";
import { createEditorStore } from "./editor-store.js";
import { useAuth } from "@repo/auth";

const EditorContext = createContext(null);

export function EditorProvider({ initialTemplateId, children }) {
  const [store] = useState(() => createEditorStore(initialTemplateId));
  const { user } = useAuth();
  useLayoutEffect(() => {
    store.getState().setLocalIdentity(user?.uid ?? null);
  }, [store, user?.uid]);
  useEffect(() => {
    store.getState().activate();
    void store.getState().initialize();
    return () => store.getState().dispose();
  }, [store]);
  return (
    <EditorContext.Provider value={store}>{children}</EditorContext.Provider>
  );
}

/** Shared by desktop inspector, mobile sheets, and the preview. */
export function useStudioEditor() {
  const store = useContext(EditorContext);
  if (!store) throw new Error("Studio controls require EditorProvider.");
  const state = useStore(store);
  const doc = state.documents[state.templateId];
  const appearance = useMemo(
    () => ({
      ...doc.appearance,
      sections: doc.sectionVisibility,
      sectionOrder: doc.sectionOrder,
    }),
    [doc.appearance, doc.sectionVisibility, doc.sectionOrder],
  );
  const previewAppearance = useMemo(
    () => ({
      ...doc.validAppearance,
      sections: doc.sectionVisibility,
      sectionOrder: doc.sectionOrder,
    }),
    [doc.validAppearance, doc.sectionVisibility, doc.sectionOrder],
  );
  return {
    ...state,
    ...doc,
    template: getInvitationTemplate(state.templateId),
    appearance,
    previewContent: doc.validContent,
    previewAppearance,
    errors: { ...doc.errors, ...doc.mediaErrors },
  };
}
