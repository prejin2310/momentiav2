import { ArrowUpRight } from "lucide-react";
import { homeContent, faqContent } from "@repo/content";
import { Accordion, Button } from "@repo/ui/components";

export function FAQSection() {
  const { faq } = homeContent;
  return (
    <section
      id="faq"
      className="home-section faq-section faq-paper-section"
      aria-labelledby="faq-heading"
    >
      <div className="page-container">
        <div className="faq-paper-layout">
          <header id="about" className="faq-introduction">
            <p className="eyebrow">{faq.eyebrow}</p>
            <h2 id="faq-heading">{faqContent.heading}</h2>
            <p className="faq-description">{faq.description}</p>
            <Button
              href="#customize"
              variant="primary"
              className="faq-studio-link"
            >
              {faq.link}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
          </header>
          <div className="faq-answer-sheet">
            <div className="faq-sheet-binding" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="faq-sheet-heading">
              <span>{faq.sheetLabel}</span>
              <span>
                {faqContent.questions.length} {faq.questionsLabel}
              </span>
            </div>
            <Accordion
              items={faqContent.questions}
              defaultOpen="personalize"
              variant="paper"
              className="faq-question-list"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
