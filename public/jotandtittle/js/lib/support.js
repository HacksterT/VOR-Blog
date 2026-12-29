// Honest-free support links (Ko-fi, printable study pack). Pure logic: a link
// is shown only once its URL is configured; there is never a placeholder or
// dead link.

export const SUPPORT_LINKS = Object.freeze([
  { key: "kofiUrl", label: "Support Hosting on Ko-fi" },
  { key: "studyPackUrl", label: "Printable Proverbs Study Pack" },
]);

function isLiveUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** @returns {{ key: string, label: string, url: string }[]} only the links with a usable https URL */
export function liveSupportLinks(config) {
  return SUPPORT_LINKS.filter((l) => isLiveUrl(config?.[l.key])).map((l) => ({ ...l, url: config[l.key].trim() }));
}
