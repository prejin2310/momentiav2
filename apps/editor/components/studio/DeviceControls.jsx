import { studioConfig } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { IconButton } from "./IconButton.jsx";
import { StudioIcon } from "./StudioIcon.jsx";
export function DeviceControls({ device, onChange }) {
  return (
    <div
      className="studio-devices"
      role="group"
      aria-label={copy.toolbar.devices}
    >
      {studioConfig.devices.map((item) => (
        <IconButton
          key={item.id}
          label={item.label}
          aria-pressed={device === item.id}
          onClick={() => onChange(item.id)}
        >
          <StudioIcon name={item.icon} size={18} />
        </IconButton>
      ))}
    </div>
  );
}
