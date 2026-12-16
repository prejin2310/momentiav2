import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { homeContent } from "@repo/content";

/** Registry-backed homepage preview; links to the existing isolated invitation demo. */
export function FeaturedTemplateCard({ template, index = 0 }) {
  return (
    <a className="cinema-template" href={template.href}>
      <div className="cinema-template-image">
        <Image src={template.image} alt={template.name} fill loading="lazy"
          sizes="(max-width: 599px) 96px, 112px" />
        <span className="cinema-template-number" aria-hidden="true">0{index + 1}</span>
      </div>
      <div className="cinema-template-copy">
        <span className="cinema-label">{template.collection}</span>
        <span className="cinema-template-title">{template.name}</span>
        <span className="cinema-template-action">{homeContent.labels.preview}<ArrowUpRight size={16} aria-hidden="true" /></span>
      </div>
    </a>
  );
}
