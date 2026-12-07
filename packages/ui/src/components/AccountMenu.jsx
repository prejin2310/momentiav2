"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./Button.jsx";
import { ProfileAvatar } from "./ProfileAvatar.jsx";
import "./account-menu.css";

/** Presentation only: identity, navigation items, labels and logout callback are supplied by the app. */
export function AccountMenu({
  user,
  items,
  labels,
  onSignOut,
  busy = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <div
      className="momentia-account-menu"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="momentia-account-trigger"
        aria-expanded={open}
        aria-label={labels.account}
        onClick={() => setOpen(!open)}
      >
        <ProfileAvatar seed={user.uid} photoURL={user.photoURL} />
        <span>{user.displayName || labels.fallbackName}</span>
      </button>
      {open && (
        <div className="momentia-account-panel">
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => {
                onNavigate?.(event);
                setOpen(false);
              }}
            >
              {item.label}
            </a>
          ))}
          <Button variant="ghost" onClick={onSignOut} loading={busy}>
            {labels.signOut}
          </Button>
        </div>
      )}
    </div>
  );
}
