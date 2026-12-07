import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@repo/ui/components";
import { InvitationRenderer } from "@repo/theme-engine";
import { getStudioUrl, routesConfig } from "@repo/config";
import { homeContent, studioContent } from "@repo/content";
import "./invitation-demo.css";

/** Website actions stay outside the invitation's isolated styling boundary. */
export function InvitationDemo({ templateId, version, name }) {
  return (
    <div className="invitation-demo-page">
      <header className="invitation-demo-toolbar">
        <Button
          variant="ghost"
          href={routesConfig.web.home}
          aria-label={studioContent.back}
          icon={<ArrowLeft size={18} />}
        />
        <span>{name}</span>
        <Button href={getStudioUrl(templateId)}>
          {homeContent.labels.customize}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </header>
      <InvitationRenderer
        templateId={templateId}
        templateVersion={version}
        mode="demo"
        style={{ height: "calc(100dvh - 64px)" }}
      />
    </div>
  );
}
