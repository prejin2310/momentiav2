import { GridLayer } from "./GridLayer.jsx";
export function FadedGrid({ variant = "dots", ...props }) {
  return <GridLayer {...props} variant={variant} faded />;
}
