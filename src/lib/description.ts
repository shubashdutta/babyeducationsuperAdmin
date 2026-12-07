export function prepareBranchDescription(
  rawValue: string,
  maxLength = 1000,
): string {
  const normalized = rawValue
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  return normalized.slice(0, Math.max(0, maxLength));
}
