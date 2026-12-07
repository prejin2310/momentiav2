import { InvitationDemo } from "../../../components/demo/InvitationDemo.jsx";
import { defaultContent } from "@repo/themes/the-eternal-vows/defaultContent";
import { config } from "@repo/themes/the-eternal-vows/config";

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
        url: "/invitations/the-eternal-vows/together.webp",
        width: 1200,
        height: 1800,
        alt: defaultContent.hero.image.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultContent.metadata.title,
    description: defaultContent.metadata.description,
    images: ["/invitations/the-eternal-vows/together.webp"],
  },
  other: { "page-type": "service", "site-kind": "other" },
};

export const viewport = { themeColor: config.palette.ivory };

export default function EternalVowsDemoPage() {
  return (
    <InvitationDemo
      templateId="the-eternal-vows"
      version={config.version}
      name={config.name}
    />
  );
}
