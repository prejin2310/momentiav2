import { termsContent } from "@repo/content";
import { routesConfig } from "@repo/config";
import { LegalPageLayout } from "../../components/information/LegalPageLayout.jsx";
import { legalPageMetadata } from "../../components/information/legal-publication.js";

export const metadata = legalPageMetadata(termsContent);

export default function Terms() {
  return (
    <LegalPageLayout content={termsContent} path={routesConfig.web.terms} />
  );
}
