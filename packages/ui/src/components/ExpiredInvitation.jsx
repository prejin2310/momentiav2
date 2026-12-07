import { Button } from "./Button.jsx";
import { LineGrid } from "../backgrounds/LineGrid.jsx";
import "./expired-invitation.css";

/** Generic unavailable view. Accept presentation copy only, never a customer
 * record/slug/media. Both expired and missing links may use the same safe view.
 * @param {{title:string, description:string, homeLabel:string, homeHref?:string}} props
 */
export function ExpiredInvitation({
  title,
  description,
  homeLabel,
  homeHref = "/",
}) {
  return (
    <main className="momentia-expired">
      <LineGrid />
      <section aria-labelledby="expired-invitation-title">
        <span className="momentia-expired-mark" aria-hidden="true">
          *
        </span>
        <h1 id="expired-invitation-title">{title}</h1>
        <p>{description}</p>
        <Button href={homeHref} tone="yellow">
          {homeLabel}
        </Button>
      </section>
    </main>
  );
}
