import { InvitationDemo } from "../../../components/demo/InvitationDemo.jsx";
import { config } from "@repo/themes/bougainvillea-villa/config";
import { defaultContent } from "@repo/themes/bougainvillea-villa/defaultContent";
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
        url: "/invitations/bougainvillea-villa/thumbnail.webp",
        alt: "Bougainvillea Villa wedding invitation",
      },
    ],
  },
};
export default function Page() {
  return (
    <InvitationDemo
      templateId={config.id}
      version={config.version}
      name={config.name}
    />
  );
}
