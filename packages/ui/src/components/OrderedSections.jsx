import { Fragment } from "react";

/** Render keyed, caller-owned sections in resolved order without layout wrappers.
 * @param {{order: string[], sections: Object<string, import('react').ReactNode>}} props
 */
export function OrderedSections({ order, sections }) {
  return order.map((id) =>
    sections[id] ? <Fragment key={id}>{sections[id]}</Fragment> : null,
  );
}
