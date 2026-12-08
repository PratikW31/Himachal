// Helpers for turning shared photo links into displayable images.
// Works with client-safe code (no Node-only imports).

const DRIVE_ID = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=|thumbnail\?id=)([\w-]+)/;

export function linkKind(link: string): "Google Drive" | "Apple iCloud" | "Link" {
  if (DRIVE_ID.test(link) || link.includes("drive.google.com")) return "Google Drive";
  if (link.includes("icloud.com")) return "Apple iCloud";
  return "Link";
}

// Returns a URL that <img> can show, or "" if the link cannot be previewed
// (e.g. iCloud shared pages). Google Drive files must be shared as "Anyone with the link".
export function toDisplayImage(link: string): string {
  const drive = link.match(DRIVE_ID);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1200`;
  if (/\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(link)) return link;
  return "";
}

export function isValidLink(link: string): boolean {
  try {
    const u = new URL(link);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
