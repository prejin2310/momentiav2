import { refundContent } from "@repo/content";
import { routesConfig } from "@repo/config";
import { LegalPageLayout } from "../../components/information/LegalPageLayout.jsx";
import { legalPageMetadata } from "../../components/information/legal-publication.js";

export const metadata = legalPageMetadata(refundContent);

export default function Refund() {
  return (
    <LegalPageLayout content={refundContent} path={routesConfig.web.refund} />
  );
}
