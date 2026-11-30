// فهرس البحث: كل المنشورات بنصوصها، يُبنى مع الموقع في /search-index.json
export const data = { permalink: "/search-index.json", eleventyExcludeFromCollections: true };

const strip = (html) =>
  String(html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h\d|blockquote|br|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();

export function render({ collections }) {
  const asList = (c) => (Array.isArray(c) ? c : typeof c === "string" ? c.split(/[,،]/) : []).map((x) => String(x).trim()).filter(Boolean);
  const items = collections.allPosts.map((p) => ({
    t: p.data.title || "",
    u: p.url,
    s: p.data.section || p.url.split("/")[1],
    d: new Date(p.date).toISOString().slice(0, 10),
    h: this.arDate(p.date),
    c: asList(p.data.categories),
    m: p.data.summary || "",
    x: strip(p.content),
  }));
  return JSON.stringify(items);
}
