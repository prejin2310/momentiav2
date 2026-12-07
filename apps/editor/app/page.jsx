import { Studio } from "../components/studio/Studio.jsx";
export default async function StudioPage({ searchParams }) {
  const params = await searchParams;
  const templateId =
    typeof params.template === "string" ? params.template : undefined;
  return (
    <Studio key={templateId ?? "default"} initialTemplateId={templateId} />
  );
}
