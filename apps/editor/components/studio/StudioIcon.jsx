import {
  Type,
  Palette,
  Image,
  Music2,
  Settings2,
  Smartphone,
  Tablet,
  Monitor,
} from "lucide-react";
const icons = {
  Type,
  Palette,
  Image,
  Music2,
  Settings2,
  Smartphone,
  Tablet,
  Monitor,
};
export function StudioIcon({ name, size = 20 }) {
  const Icon = icons[name] ?? Type;
  return <Icon size={size} strokeWidth={1.65} aria-hidden="true" />;
}
