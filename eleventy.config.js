// إعدادات بناء المدونة (Eleventy)
const SECTIONS = ["articles", "research", "letters", "fawaid"];

// رابط مختصر يحافظ على الحروف العربية
const arSlug = (s) =>
  String(s || "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .toLowerCase();

// الترتيب: ما له رقم ترتيب يأتي أولًا (الأصغر فالأكبر)، ثم الأحدث تاريخًا
const sortItems = (items) =>
  items
    .filter((p) => !p.data.draft)
    .sort((a, b) => {
      const oa = Number.isFinite(+a.data.order) && a.data.order !== null && a.data.order !== "" ? +a.data.order : 1e9;
      const ob = Number.isFinite(+b.data.order) && b.data.order !== null && b.data.order !== "" ? +b.data.order : 1e9;
      if (oa !== ob) return oa - ob;
      return b.date - a.date;
    });

const asList = (c) =>
  Array.isArray(c) ? c : typeof c === "string" ? c.split(/[,،]/) : [];

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.svg": "favicon.svg" });

  for (const s of SECTIONS) {
    eleventyConfig.addCollection(s, (api) =>
      sortItems(api.getFilteredByGlob(`src/${s}/*.md`))
    );
  }

  eleventyConfig.addCollection("allPosts", (api) =>
    api
      .getFilteredByGlob(SECTIONS.map((s) => `src/${s}/*.md`))
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  // قائمة التصنيفات مع عدد ما في كل تصنيف
  eleventyConfig.addCollection("categoryList", (api) => {
    const map = new Map();
    api
      .getFilteredByGlob(SECTIONS.map((s) => `src/${s}/*.md`))
      .filter((p) => !p.data.draft)
      .forEach((p) =>
        asList(p.data.categories).forEach((c) => {
          c = String(c).trim();
          if (!c) return;
          if (!map.has(c)) map.set(c, []);
          map.get(c).push(p);
        })
      );
    return [...map.entries()]
      .map(([name, posts]) => ({
        name,
        slug: arSlug(name),
        posts: posts.sort((a, b) => b.date - a.date),
      }))
      .sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name, "ar"));
  });

  eleventyConfig.addShortcode("year", () => new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false }));
  eleventyConfig.addFilter("arSlug", arSlug);
  eleventyConfig.addFilter("asList", asList);
  // التاريخ الهجري (تقويم أم القرى)، والميلادي بجانبه في صفحة المقال
  eleventyConfig.addFilter("arDate", (d) =>
    new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(d))
  );
  eleventyConfig.addFilter("gDate", (d) =>
    new Intl.DateTimeFormat("ar-EG", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(d)) + "م"
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("arNum", (n) => Number(n).toLocaleString("ar-EG"));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("readingTime", (html) => {
    const words = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  });
  eleventyConfig.addFilter("sectionOf", (url) => (String(url).split("/")[1] || ""));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
