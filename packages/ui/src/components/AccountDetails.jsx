import { ProfileAvatar } from "./ProfileAvatar.jsx";
import { Button } from "./Button.jsx";
import "./account-details.css";
/** Read-only account presentation; all content and links come from the owner. */
export function AccountDetails({
  user,
  title,
  description,
  labels,
  backHref,
  children,
}) {
  return (
    <main className="momentia-account-details">
      <section>
        {children}
        <ProfileAvatar
          seed={user.uid}
          photoURL={user.photoURL}
          size="lg"
          label={labels.account}
        />
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        <dl>
          <div>
            <dt>{labels.name}</dt>
            <dd>{user.displayName}</dd>
          </div>
          <div>
            <dt>{labels.email}</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
        <Button href={backHref} tone="yellow">
          {labels.continue}
        </Button>
      </section>
    </main>
  );
}
