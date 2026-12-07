export const appConfig = {
  locale: "en",
  notifications: {
    duration: 5000,
    visibleToasts: 3,
    labels: {
      success: "Success",
      error: "Error",
      warning: "Check your details",
      info: "Information",
      loading: "Working…",
    },
    messages: {
      optimizingPhoto: "Optimizing photo...",
      studioLocalPhoto:
        "Your photo is ready in this preview. It has not been uploaded or saved.",
      studioLocalAudio:
        "Your audio is ready in this preview. It has not been uploaded or saved.",
      information: "You have a new update.",
      working: "Working on your request…",
      signInUnavailable:
        "You're exploring a design preview. Account sign-in isn't available here yet.",
      policyUnavailable:
        "This policy is being prepared. No policy terms are available in this preview.",
      previewOnly:
        "This invitation is a preview. Personalize it in the studio below.",
    },
  },
  theme: {
    defaultPreference: "system",
    storageKey: "momentia-theme",
    options: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "System" },
    ],
    toggleLabel: "Appearance",
  },
};
