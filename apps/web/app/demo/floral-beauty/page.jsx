import { InvitationDemo } from "../../../components/demo/InvitationDemo.jsx";
import { defaultContent } from "@repo/themes/floral-beauty/defaultContent";
import { config } from "@repo/themes/floral-beauty/config";

export const metadata = {
  title: defaultContent.metadata.title,
  description: defaultContent.metadata.description,
  robots: { index: false, follow: false },
  openGraph: {
    title: defaultContent.metadata.title,
    description: defaultContent.metadata.description,
    type: "website",
    images: [
      {
        url: "/invitations/floral-beauty/lotus.webp",
        alt: "Painted pink lotus flowers for Floral Beauty",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultContent.metadata.title,
    description: defaultContent.metadata.description,
    images: ["/invitations/floral-beauty/lotus.webp"],
  },
  other: { "page-type": "service", "site-kind": "other" },
};
export const viewport = { themeColor: config.palette.ivory };

export default function FloralBeautyDemoPage() {
  return (
    <InvitationDemo
      templateId="floral-beauty"
      version={config.version}
      name={config.name}
    />
  );
}
