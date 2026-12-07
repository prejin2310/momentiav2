"use client";

import { Search, ArrowUpRight } from "lucide-react";
import { filterDesigns } from "./filter-designs.js";
import { homeContent } from "@repo/content";
import { Button, TextField } from "@repo/ui/components";
import { useHome } from "./HomeProvider.jsx";

export function TemplateSearch({ onNavigate }) {
  const { searchQuery, setSearchQuery, chooseOccasion } = useHome();
  const { search, designs } = homeContent;
  const results = filterDesigns(designs, { query: searchQuery });
  function navigate(event) {
    if (event?.type === "submit") {
      event.preventDefault();
      window.location.hash = "designs";
    }
    chooseOccasion("all");
    onNavigate?.();
  }
  return (
    <form className="template-search" action="/#designs" onSubmit={navigate}>
      <TextField
        label={search.label}
        type="search"
        placeholder={search.placeholder}
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        autoComplete="off"
      />
      <p className="search-result-count" role="status">
        {results.length} {search.results}
      </p>
      <div className="search-results">
        {results.map((design) => (
          <a
            key={design.id}
            href={"/#design-" + design.id}
            onClick={(event) => {
              setSearchQuery(design.name);
              navigate(event);
            }}
          >
            <span>
              <strong>{design.name}</strong>
              <small>{design.occasion}</small>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        ))}
        {!results.length && <p className="search-empty">{search.empty}</p>}
      </div>
      <Button type="submit" disabled={!results.length}>
        <Search size={18} aria-hidden="true" />
        {search.submit}
      </Button>
    </form>
  );
}
