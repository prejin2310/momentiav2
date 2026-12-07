"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { optimizeImage } from "@repo/storage/client";
import { homeContent } from "@repo/content";
import { getStudioUrl } from "@repo/config";
import { toast } from "@repo/ui/utils";

const HomeContext = createContext(null);

export function HomeProvider({ children }) {
  const [coloursPaused, setColoursPaused] = useState(false);
  const [occasion, setOccasion] = useState("all");
  const [searchQuery, updateSearchQuery] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState(homeContent.designs[0]);
  const [draft, setDraft] = useState({
    ...homeContent.designs[0].demo,
    photo: homeContent.designs[0].image,
    accent: homeContent.studio.swatches[0].value,
  });
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const photoJob = useRef(null);
  useEffect(() => () => photoJob.current?.abort(), []);
  useEffect(
    () => () => {
      if (uploadedPhoto) URL.revokeObjectURL(uploadedPhoto);
    },
    [uploadedPhoto],
  );

  function setSearchQuery(value) {
    updateSearchQuery(value);
    setCatalogPage(1);
  }
  function chooseOccasion(value) {
    setCatalogPage(1);
    setOccasion(value);
  }
  function customize(design) {
    photoJob.current?.abort();
    if (design.demoRoute) {
      window.location.assign(getStudioUrl(design.id));
      return;
    }
    setSelected(design);
    setDraft({
      ...design.demo,
      photo: design.image,
      accent: homeContent.studio.swatches[0].value,
    });
    setUploadedPhoto(null);
    setPreview(null);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById("customize")?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      });
    });
    toast.success("designSelected");
  }
  function updateDraft(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }
  function resetDraft() {
    photoJob.current?.abort();
    setDraft({
      ...selected.demo,
      photo: selected.image,
      accent: homeContent.studio.swatches[0].value,
    });
    setUploadedPhoto(null);
  }
  async function uploadPhoto(file) {
    if (!file) return;
    photoJob.current?.abort();
    const controller = new AbortController();
    photoJob.current = controller;
    const loading = toast.loading("optimizingPhoto", { id: "home-photo" });
    try {
      const result = await optimizeImage(file, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(result.blob);
      setUploadedPhoto(url);
      updateDraft("photo", url);
      toast.success("photoReady", { id: "home-photo" });
    } catch (error) {
      if (error.name !== "AbortError")
        toast.validation("photoProcessingFailed", { id: "home-photo" });
    } finally {
      if (photoJob.current === controller) toast.dismiss(loading);
    }
  }
  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(
        [draft.names, draft.date, draft.venue].filter(Boolean).join("\n"),
      );
      toast.success("invitationDetailsCopied");
    } catch {
      toast.error("clipboardUnavailable");
    }
  }
  return (
    <HomeContext.Provider
      value={{
        coloursPaused,
        setColoursPaused,
        occasion,
        catalogPage,
        setCatalogPage,
        searchQuery,
        setSearchQuery,
        chooseOccasion,
        preview,
        setPreview,
        selected,
        draft,
        updateDraft,
        resetDraft,
        customize,
        uploadPhoto,
        copyDetails,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
}

export function useHome() {
  return useContext(HomeContext);
}
