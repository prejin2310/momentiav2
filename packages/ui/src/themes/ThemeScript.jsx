import { themeInitializationScript } from "./theme-script.js";

// A source URL opts into React's executable, deduplicated script-resource path.
// Keeping the tiny bootstrap in the URL avoids another network request.
const themeScriptSource = `data:text/javascript;charset=utf-8,${encodeURIComponent(themeInitializationScript)}`;

/** Mount once in the root head; theme preference is applied before first paint. */
export function ThemeScript() {
  return (
    <script
      id="momentia-theme-initialization"
      async
      blocking="render"
      src={themeScriptSource}
    />
  );
}
