/** Match the frontend catalog by occasion and a user-entered search phrase. */
export function filterDesigns(designs, { occasion = "all", query = "" } = {}) {
  const phrase = query.trim().toLowerCase();
  return designs.filter(
    (design) =>
      (occasion === "all" ||
        design.occasionId === occasion ||
        (occasion === "premium" &&
          (design.collection === "Signature Premium" ||
            design.badge?.startsWith("Premium")))) &&
      [
        design.name,
        design.occasion,
        design.badge,
        design.collection,
        design.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(phrase),
  );
}
