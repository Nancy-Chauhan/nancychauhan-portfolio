// Minutes to read a post, from its Markdown body (code blocks, images, links and HTML left out of the count).
const WORDS_PER_MINUTE = 230;

export const readingMinutes = (body?: string): number | null => {
  if (!body?.trim()) return null;
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter((w) => /\w/.test(w)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};
