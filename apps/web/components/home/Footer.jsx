"use client";

import { useState } from "react";
import { ArrowUpRight, ArrowUp, Share2, Pause, Play } from "lucide-react";
import { siteConfig, navigationConfig, socialConfig } from "@repo/config";
import { homeContent } from "@repo/content";
import { toast } from "@repo/ui/utils";
import { Button, Modal, PaperSticker, TextField } from "@repo/ui/components";
import { useMotionSettings } from "@repo/ui/animations";
import { useHome } from "./HomeProvider.jsx";

function FooterLinkGroup({ label, links, tone }) {
  return (
    <nav className="footer-link-group" aria-label={label}>
      <h3>
        <PaperSticker tone={tone}>{label}</PaperSticker>
      </h3>
      <div>
        {links.map((link) => (
          <a
            key={link.href + link.label}
            href={link.href}
            onClick={link.onClick}
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function Footer() {
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const { reducedMotion } = useMotionSettings();
  const { chooseOccasion, setSearchQuery, coloursPaused, setColoursPaused } =
    useHome();
  const ColourIcon = coloursPaused ? Play : Pause;
  const { footer, labels, occasions } = homeContent;
  const share = async () => {
    if (sharing) return;
    setSharing(true);
    const url = new URL("/", window.location.origin).href;
    const data = { title: siteConfig.name, text: siteConfig.tagline, url };
    try {
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare(data))
      ) {
        try {
          await navigator.share(data);
          return;
        } catch (error) {
          if (error?.name === "AbortError") return;
          // Unsupported or denied sharing still has a copy-link fallback.
        }
      }
      try {
        if (!navigator.clipboard?.writeText)
          throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(url);
        toast.success("linkCopied");
      } catch {
        // Local HTTP previews and denied clipboard access need a selectable link.
        setShareUrl(url);
      }
    } finally {
      setSharing(false);
    }
  };
  return (
    <footer className="site-footer notebook-footer">
      <div className="page-container">
        <div className="footer-wordmark-wrap">
          <a
            href="/#top"
            className="footer-wordmark"
            data-paused={coloursPaused}
            aria-label={labels.home}
          >
            {siteConfig.name.toLowerCase()}
            <span className="brand-period" aria-hidden="true" />
          </a>
          <button
            type="button"
            className="icon-button footer-colour-control"
            data-static={reducedMotion}
            disabled={reducedMotion}
            aria-label={
              coloursPaused ? footer.playColours : footer.pauseColours
            }
            title={coloursPaused ? footer.playColours : footer.pauseColours}
            onClick={() => setColoursPaused((value) => !value)}
          >
            <ColourIcon size={14} aria-hidden="true" />
          </button>
        </div>
        <div className="footer-intro">
          <div className="footer-intro-copy">
            <p className="footer-hand-note">{footer.note}</p>
            <h2>{siteConfig.tagline}</h2>
          </div>
          <div className="footer-welcome-actions">
            <Button
              href="/#designs"
              variant="outline"
              className="footer-explore"
            >
              {labels.explore}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="footer-share"
              onClick={share}
              loading={sharing}
            >
              <Share2 size={16} aria-hidden="true" />
              {labels.share}
            </Button>
          </div>
        </div>
        <div className="footer-link-groups">
          {navigationConfig.footer.map((group, index) => (
            <FooterLinkGroup
              key={group.label}
              label={group.label}
              links={group.items}
              tone={index === 0 ? "yellow" : "mint"}
            />
          ))}
          <FooterLinkGroup
            label={labels.occasions}
            tone="pink"
            links={occasions.items.map((item) => ({
              label: item.label,
              href: "/#designs",
              onClick: () => {
                setSearchQuery("");
                chooseOccasion(item.id);
              },
            }))}
          />
        </div>
        {socialConfig.links.length > 0 && (
          <nav className="footer-social" aria-label={labels.social}>
            {socialConfig.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>
        )}
        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {labels.copyright}
          </p>
          <nav className="footer-legal" aria-label={footer.legalLabel}>
            {navigationConfig.legal.map((item) => (
              <a href={item.href} key={item.label}>
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#top"
            className="footer-top-link"
            aria-label={footer.backToTop}
          >
            <ArrowUp size={17} aria-hidden="true" />
          </a>
        </div>
        <a
          className="photo-credit"
          href={footer.creditHref}
          target="_blank"
          rel="noreferrer"
        >
          {labels.photoCredit}
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
      <Modal
        open={Boolean(shareUrl)}
        onClose={() => setShareUrl("")}
        title={labels.share}
        closeLabel={labels.close}
        className="footer-share-modal"
      >
        <TextField
          label={footer.shareLinkLabel}
          value={shareUrl}
          readOnly
          description={footer.shareLinkHint}
          onFocus={(event) => event.target.select()}
          onClick={(event) => event.currentTarget.select()}
        />
        <Button variant="outline" onClick={() => setShareUrl("")}>
          {footer.shareDone}
        </Button>
      </Modal>
    </footer>
  );
}
