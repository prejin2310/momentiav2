import { InvitationDemo } from "../../../components/demo/InvitationDemo.jsx";
import { config } from "@repo/themes/divine-heritage/config";
import { defaultContent } from "@repo/themes/divine-heritage/defaultContent";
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
        url: "/invitations/divine-heritage/thumbnail.webp",
        alt: "Divine Heritage temple wedding invitation",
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
