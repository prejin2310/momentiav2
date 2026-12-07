"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import "./pagination.css";

/** Controlled pagination; owning screens handle filtering, slicing and focus. */
export function Pagination({ page, pageCount, onPageChange, labels }) {
  return (
    <nav className="momentia-pagination" aria-label={labels.label}>
      <button
        type="button"
        className="pagination-arrow"
        disabled={page <= 1}
        aria-label={labels.previous}
        onClick={() => onPageChange(page - 1)}
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map(
        (number) => (
          <button
            type="button"
            key={number}
            aria-label={labels.page + " " + number}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
          >
            {String(number).padStart(2, "0")}
          </button>
        ),
      )}
      <button
        type="button"
        className="pagination-arrow"
        disabled={page >= pageCount}
        aria-label={labels.next}
        onClick={() => onPageChange(page + 1)}
      >
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
