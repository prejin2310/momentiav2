import { studioContent as copy } from "@repo/content";

/** Shared privacy copy; collapsible keeps the draft manager compact on phones. */
export function DraftPrivacyNotice({ collapsible = false }) {
  const content = (
    <>
      <p>{copy.privacy.description}</p>
      <p>{copy.privacy.warning}</p>
      <p>{copy.privacy.accounts}</p>
    </>
  );
  if (collapsible)
    return (
      <details>
        <summary>{copy.privacy.title}</summary>
        {content}
      </details>
    );
  return (
    <section aria-label={copy.privacy.title}>
      <h3>{copy.privacy.title}</h3>
      {content}
    </section>
  );
}
