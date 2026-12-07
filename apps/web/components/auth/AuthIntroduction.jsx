import Image from "next/image";
import { authContent } from "@repo/content";
import { PaperSticker } from "@repo/ui/components";

/** Existing Momentia photograph; the account action stays first in the mobile layout. */
export function AuthIntroduction() {
  return (
    <aside className="auth-introduction">
      <div className="auth-photo-frame">
        <Image
          src="/images/wedding-couple.webp"
          alt={authContent.photoAlt}
          fill
          sizes="(max-width: 767px) 0px, (max-width: 1023px) 42vw, 520px"
        />
        <PaperSticker tone="yellow">{authContent.photoLabel}</PaperSticker>
      </div>
    </aside>
  );
}
