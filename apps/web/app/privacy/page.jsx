import { privacyContent } from "@repo/content";
import { routesConfig } from "@repo/config";
import { LegalPageLayout } from "../../components/information/LegalPageLayout.jsx";
import { legalPageMetadata } from "../../components/information/legal-publication.js";

export const metadata = legalPageMetadata(privacyContent);

export default function Privacy() {
  return (
    <LegalPageLayout content={privacyContent} path={routesConfig.web.privacy} />
  );
}
