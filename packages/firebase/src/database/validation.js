import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { safeCustomizationText } from "../security/data.js";

export function invalid() {
  const error = new Error("Invalid database document");
  error.code = "momentia/invalid-document";
  throw error;
}
export const text = (max, min = 1) => (value) =>
  typeof value === "string" && value.length >= min && value.length <= max &&
  !/\p{Cc}/u.test(value);
export const identifier = (value) => text(128)(value) &&
  !value.includes("/") && value !== "." && value !== ".." && !/^__.*__$/u.test(value);
export const version = (value) => typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,39}$/u.test(value);
export function templateDocumentId(templateId, templateVersion) {
  if (!identifier(templateId) || !text(80)(templateId) || !version(templateVersion)) invalid();
  return `${templateId}@${templateVersion}`;
}
export const slug = (value) => typeof value === "string" &&
  /^[a-z0-9](?:[a-z0-9-]{6,78}[a-z0-9])$/u.test(value);
export const choice = (...values) => (value) => values.includes(value);
export const nullable = (check) => (value) => value === null || check(value);
export const integer = (value) => Number.isSafeInteger(value) && value >= 0;
export const boolean = (value) => typeof value === "boolean";
export const timestamp = (value) => value instanceof Timestamp;
export const generatedTimestamp = (value) => timestamp(value) ||
  (value instanceof FieldValue && value.isEqual(FieldValue.serverTimestamp()));
export const httpsURL = (value) => {
  if (!text(2048)(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
};
export const emailAddress = (value) => text(320)(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value);
export const assetPath = (value) => httpsURL(value) ||
  (text(512)(value) && value.startsWith("/") && !value.startsWith("//") &&
    !/[\\]/u.test(value) && !value.split("/").includes(".."));
export const list = (check, max) => (value) => Array.isArray(value) &&
  value.length <= max && value.every(check);
export function object(fields) {
  return (value) => value !== null && typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length === Object.keys(fields).length &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
}
export const timezone = (value) => {
  if (!text(100)(value)) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
  catch { return false; }
};
export const dateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value) ||
    value < "2000-01-01" || value > "9999-12-24") return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

// Bounded data-only JSON. Template-specific content/media policies remain a
// mandatory additional publishing check; this does not authorize publication.
export function contentMap(value) {
  let nodes = 0;
  function visit(entry, depth) {
    if (++nodes > 10000 || depth > 16) return false;
    if (entry === null || typeof entry === "boolean") return true;
    if (typeof entry === "number") return Number.isFinite(entry);
    if (typeof entry === "string") return entry.length <= 20000 && safeCustomizationText(entry);
    if (Array.isArray(entry)) return entry.length <= 200 && entry.every((item) => visit(item, depth + 1));
    return entry && Object.getPrototypeOf(entry) === Object.prototype &&
      Object.entries(entry).every(([key, item]) =>
        text(100)(key) && !["__proto__", "constructor", "prototype"].includes(key) && visit(item, depth + 1));
  }
  return value && Object.getPrototypeOf(value) === Object.prototype && visit(value, 0) &&
    Buffer.byteLength(JSON.stringify(value), "utf8") <= 200000;
}
