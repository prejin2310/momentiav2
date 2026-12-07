import { InvitationDemo } from "../../../components/demo/InvitationDemo.jsx";
import { defaultContent } from "@repo/themes/royal-kerala/defaultContent";
import { config } from "@repo/themes/royal-kerala/config";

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
        url: "/invitations/royal-kerala/together.webp",
        alt: "A Kerala wedding in an ivory palace courtyard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultContent.metadata.title,
    description: defaultContent.metadata.description,
    images: ["/invitations/royal-kerala/together.webp"],
  },
};
export const viewport = { themeColor: config.palette.ivory };

export default function RoyalKeralaDemoPage() {
  return (
    <InvitationDemo
      templateId="royal-kerala"
      version={config.version}
      name={config.name}
    />
  );
}
