/** Drafts require approved content AND an effective date before public rendering. */
export function isLegalPolicyApproved(content) {
  return (
    content.status === "approved" &&
    Boolean(content.effectiveDate) &&
    content.sections.length > 0
  );
}

export function legalPageMetadata(content) {
  return {
    title: content.metadata.title,
    description: content.metadata.description,
    robots: { index: isLegalPolicyApproved(content), follow: true },
    openGraph: {
      title: content.metadata.title,
      description: content.metadata.description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: content.metadata.title,
      description: content.metadata.description,
    },
  };
}
