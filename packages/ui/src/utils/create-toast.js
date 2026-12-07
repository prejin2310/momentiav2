import {
  appConfig,
  errorMessages,
  successMessages,
  validationMessages,
} from "@repo/config";

const settings = appConfig.notifications;

function message(catalog, key, fallback) {
  if (typeof key === "string") {
    if (Object.hasOwn(catalog, key)) return catalog[key];
    if (Object.values(catalog).includes(key)) return key;
  }
  return catalog[fallback];
}

const resolve = {
  success: (key) => message(successMessages, key, "actionCompleted"),
  error: (key) => message(errorMessages, key, "unexpected"),
  warning: (key) => message(validationMessages, key, "invalidDetails"),
  info: (key) => message(settings.messages, key, "information"),
  loading: (key) => message(settings.messages, key, "working"),
};

/** Shared policy; adapter injection lets tests exercise notification lifecycles. */
export function createToast(adapter) {
  const active = new Map();

  function reserve(key, onDismiss) {
    const entry = { key };
    active.set(key, entry);
    entry.release = (id) => {
      if (active.get(key) === entry) active.delete(key);
      onDismiss?.(id);
    };
    return entry;
  }

  function show(type, key, options = {}) {
    const title = resolve[type](key);
    const identity = `${type}:${options.id ?? title}`;
    if (active.has(identity)) return active.get(identity).id;
    const entry = reserve(identity, options.onDismiss);
    const shared = {
      id: identity,
      classNames: { wrapper: "momentia-toast" },
      sound: false,
      showTimestamp: false,
      onDismiss: entry.release,
    };
    try {
      entry.id =
        type === "loading"
          ? adapter.promise(new Promise(() => {}), {
              ...shared,
              loading: settings.labels.loading,
              success: settings.labels.success,
              error: settings.labels.error,
              description: { loading: title },
              timing: { displayDuration: settings.duration },
            })
          : adapter[type](settings.labels[type], {
              ...shared,
              description: title,
              duration: options.duration ?? settings.duration,
              timing: {
                displayDuration: options.duration ?? settings.duration,
              },
            });
      return entry.id;
    } catch (error) {
      active.delete(identity);
      throw error;
    }
  }

  const api = {
    success: (key, options) => show("success", key, options),
    error: (key, options) => show("error", key, options),
    warning: (key, options) => show("warning", key, options),
    validation: (key, options) => show("warning", key, options),
    info: (key, options) => show("info", key, options),
    loading: (key, options) => show("loading", key, options),
    /**
     * Pass a factory to avoid starting duplicate work. Returns { id, promise };
     * the promise preserves the operation's result or rejection for the caller.
     */
    promise(operation, options = {}) {
      const titles = {
        loading: resolve.loading(options.loading),
        success: resolve.success(options.success),
        error: resolve.error(options.error),
      };
      const identity = `promise:${options.id ?? JSON.stringify(titles)}`;
      if (active.has(identity)) return active.get(identity).result;
      const entry = reserve(identity, options.onDismiss);
      const promise = Promise.resolve().then(() =>
        typeof operation === "function" ? operation() : operation,
      );
      // A queued toast may mount later; attach a rejection handler immediately.
      promise.catch(() => {});
      try {
        entry.id = adapter.promise(promise, {
          loading: settings.labels.loading,
          success: settings.labels.success,
          error: settings.labels.error,
          description: titles,
          classNames: { wrapper: "momentia-toast" },
          sound: false,
          showTimestamp: false,
          timing: { displayDuration: settings.duration },
          onDismiss: entry.release,
        });
        entry.result = { id: entry.id, promise };
        return entry.result;
      } catch (error) {
        active.delete(identity);
        throw error;
      }
    },
    dismiss(id) {
      for (const [key, entry] of active) {
        if (id === undefined || entry.id === id) active.delete(key);
      }
      adapter.dismiss(id);
    },
  };
  return api;
}
