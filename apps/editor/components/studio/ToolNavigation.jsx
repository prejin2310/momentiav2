import { studioConfig } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { StudioIcon } from "./StudioIcon.jsx";
export function ToolNavigation({
  active,
  onSelect,
  mobile = false,
  expanded = false,
}) {
  return (
    <nav
      className={mobile ? "studio-bottom-nav" : "studio-tool-rail"}
      aria-label={mobile ? copy.navigation.mobile : copy.navigation.tools}
    >
      {studioConfig.tools.map((tool) => (
        <button
          key={tool.id}
          type="button"
          aria-pressed={active === tool.id}
          aria-expanded={mobile ? expanded && active === tool.id : undefined}
          onClick={() => onSelect(tool.id)}
        >
          <StudioIcon name={tool.icon} />
          <span>{tool.label}</span>
        </button>
      ))}
    </nav>
  );
}
