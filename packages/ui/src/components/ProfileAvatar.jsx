"use client";
import { useState } from "react";
import { Flower2, Heart, Sparkles, Sun, Clover, Smile } from "lucide-react";
import "./profile-avatar.css";

const icons = [Flower2, Heart, Sparkles, Sun, Clover, Smile];

/** Google profile image with a deterministic brand fallback. */
export function ProfileAvatar({
  seed = "momentia",
  label,
  size = "md",
  photoURL,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const safePhoto =
    typeof photoURL === "string" &&
    /^https:\/\/([a-z0-9-]+\.)*googleusercontent\.com\//i.test(photoURL) &&
    failedUrl !== photoURL;
  const hash = Array.from(seed).reduce(
    (value, letter) => (value * 31 + letter.codePointAt(0)) >>> 0,
    0,
  );
  const index = hash % icons.length;
  const Icon = icons[index];
  return (
    <span
      className="profile-avatar"
      data-tone={index}
      data-size={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {safePhoto ? (
        <img
          src={photoURL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(photoURL)}
        />
      ) : (
        <Icon
          size={size === "lg" ? 32 : 20}
          strokeWidth={1.7}
          aria-hidden="true"
        />
      )}
    </span>
  );
}
