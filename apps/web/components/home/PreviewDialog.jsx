"use client";

import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { homeContent } from "@repo/content";
import { routesConfig, getStudioUrl } from "@repo/config";
import { Button, Modal } from "@repo/ui/components";
import { InvitationArtwork } from "./InvitationArtwork.jsx";
import { useHome } from "./HomeProvider.jsx";

export function PreviewDialog() {
  const { preview, setPreview, customize } = useHome();
  const { labels } = homeContent;
  return (
    <Modal
      open={Boolean(preview)}
      onClose={() => setPreview(null)}
      title={preview?.name ?? labels.previewTitle}
      closeLabel={labels.close}
      className="invitation-preview-modal"
    >
      {preview && (
        <div className="preview-dialog-layout">
          <div className="preview-dialog-art" data-backdrop={preview.backdrop}>
            <InvitationArtwork design={preview} />
          </div>
          <div className="preview-dialog-information">
            <p className="eyebrow">{preview.occasion}</p>
            <h3>{preview.name}</h3>
            <p>{labels.previewNote}</p>
            <dl>
              <div>
                <dt>
                  <CalendarDays size={16} aria-hidden="true" />
                  {homeContent.studio.dateLabel}
                </dt>
                <dd>{preview.demo.dateLabel}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={16} aria-hidden="true" />
                  {homeContent.studio.venueLabel}
                </dt>
                <dd>{preview.demo.venue}</dd>
              </div>
            </dl>
            {preview.price && (
              <p className="preview-dialog-price">
                {preview.price}
                <span>{labels.samplePrice}</span>
              </p>
            )}
            <Button
              href={
                preview.demoRoute
                  ? routesConfig.web[preview.demoRoute]
                  : undefined
              }
              onClick={preview.demoRoute ? undefined : () => customize(preview)}
            >
              {preview.demoRoute ? labels.preview : labels.customize}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
            {preview.demoRoute && (
              <Button href={getStudioUrl(preview.id)}>
                {labels.customize}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
