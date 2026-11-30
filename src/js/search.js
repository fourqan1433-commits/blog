// بحث المدونة — فوري، ويفهم العربية
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const q = $("q"), sec = $("sec"), cat = $("cat"), scope = $("scope"), sort = $("sort"), norm = $("norm");
  const status = $("status"), out = $("results");
  const secTitle = Object.fromEntries((window.SECTIONS || []).map((s) => [s.key, s.title]));
  let DATA = null;

  // تطبيع حرف واحد: يرجع "" إن كان يُحذف
  const DIAC = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/;
  const MAP = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي" };
  const normChar = (ch, on) => {
    if (DIAC.test(ch)) return on ? "" : (ch === "ـ" ? "" : ch);
    ch = ch.toLowerCase();
    return on && MAP[ch] ? MAP[ch] : ch;
  };
  // نص مُطبَّع مع خريطة تربط كل حرف بموضعه في الأصل (لتلوين الكلمات في النص الأصلي)
  function prep(text, on) {
    let s = "", map = [];
    for (let i = 0; i < text.length; i++) {
      let ch = text[i];
      if (/\s/.test(ch)) ch = " ";
      const n = ch === " " ? " " : normChar(ch, on);
      if (!n) continue;
      if (n === " " && s.endsWith(" ")) continue;
      s += n; map.push(i);
    }
    return { s, map };
  }
  const normStr = (t, on) => prep(t, on).s.trim();
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function findAll(hay, needle) {
    const pos = [];
    if (!needle) return pos;
    let i = hay.indexOf(needle);
    while (i !== -1) { pos.push(i); i = hay.indexOf(needle, i + needle.length); }
    return pos;
  }

  // يلوّن المواضع [بداية، نهاية] (في النص المطبع) داخل النص الأصلي
  function highlight(orig, P, ranges, from, to) {
    const marks = ranges
      .map(([a, b]) => [P.map[a], P.map[b - 1] + 1])
      .filter(([a, b]) => b > from && a < to)
      .sort((x, y) => x[0] - y[0]);
    let html = "", cur = from;
    for (let [a, b] of marks) {
      a = Math.max(a, from); b = Math.min(b, to);
      if (a < cur) continue;
      html += esc(orig.slice(cur, a)) + "<mark>" + esc(orig.slice(a, b)) + "</mark>";
      cur = b;
    }
    return html + esc(orig.slice(cur, to));
  }

  function run() {
    if (!DATA) return;
    const on = norm.checked;
    const mode = document.querySelector('input[name="m"]:checked').value;
    const raw = q.value.trim();
    syncURL(raw, mode);
    if (!raw) { out.innerHTML = ""; status.textContent = "اكتب كلمة أو عبارة للبحث في " + DATA.length.toLocaleString("ar-EG") + " منشورًا."; return; }

    const nq = normStr(raw, on);
    const terms = mode === "phrase" ? [nq] : [...new Set(nq.split(" ").filter(Boolean))];
    const titleOnly = scope.value === "title";
    const results = [];

    for (const it of DATA) {
      if (sec.value && it.s !== sec.value) continue;
      if (cat.value && !it.c.includes(cat.value)) continue;
      const T = prep(it.t, on), X = titleOnly ? { s: "", map: [] } : prep(it.x, on);
      let score = 0, hit = 0, tr = [], xr = [];
      for (const t of terms) {
        const a = findAll(T.s, t), b = findAll(X.s, t);
        if (a.length || b.length) hit++;
        score += a.length * 20 + Math.min(b.length, 30);
        a.forEach((p) => tr.push([p, p + t.length]));
        b.forEach((p) => xr.push([p, p + t.length]));
      }
      const ok = mode === "any" ? hit > 0 : hit === terms.length;
      if (!ok) continue;
      results.push({ it, score, T, X, tr, xr });
    }

    if (sort.value === "new") results.sort((a, b) => b.it.d.localeCompare(a.it.d));
    else if (sort.value === "old") results.sort((a, b) => a.it.d.localeCompare(b.it.d));
    else results.sort((a, b) => b.score - a.score || b.it.d.localeCompare(a.it.d));

    const n = results.length, N = n.toLocaleString("ar-EG");
    status.textContent = !n ? "لا نتائج. جرّب «أي كلمة» أو قلّل الكلمات."
      : n === 1 ? "نتيجة واحدة" : n === 2 ? "نتيجتان"
      : (n % 100 >= 3 && n % 100 <= 10) ? N + " نتائج" : N + " نتيجة";

    out.innerHTML = results.slice(0, 200).map(({ it, T, X, tr, xr }) => {
      let snip;
      if (xr.length) {
        const first = Math.min(...xr.map((r) => r[0]));
        const o = X.map[first];
        let from = Math.max(0, o - 90), to = Math.min(it.x.length, o + 220);
        if (from > 0) { const sp = it.x.indexOf(" ", from); if (sp !== -1 && sp < o) from = sp + 1; }
        snip = (from > 0 ? "… " : "") + highlight(it.x, X, xr, from, to) + (to < it.x.length ? " …" : "");
      } else {
        snip = esc(it.m || it.x.slice(0, 200));
      }
      const title = tr.length ? highlight(it.t, T, tr, 0, it.t.length) : esc(it.t);
      const cats = it.c.map((c) => '<a href="/categories/' + encodeURIComponent(slug(c)) + '/">#' + esc(c) + "</a>").join("");
      return '<article class="sx-item"><div class="meta"><span class="badge badge-' + esc(it.s) + '">' + esc(secTitle[it.s] || "") + "</span><span>" + esc(it.h) + '</span></div>' +
        '<h3><a href="' + it.u + '">' + title + "</a></h3><p>" + snip.replace(/\n/g, " ") + "</p>" + (cats ? '<div class="tags">' + cats + "</div>" : "") + "</article>";
    }).join("");
  }

  const slug = (s) => String(s).trim().replace(/[\s_]+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "").replace(/-+/g, "-").toLowerCase();

  function syncURL(raw, mode) {
    const p = new URLSearchParams();
    if (raw) p.set("q", raw);
    if (mode !== "phrase") p.set("m", mode);
    if (sec.value) p.set("s", sec.value);
    if (cat.value) p.set("c", cat.value);
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
  }

  // استرجاع البحث من الرابط
  const P = new URLSearchParams(location.search);
  if (P.get("q")) q.value = P.get("q");
  if (P.get("m")) { const r = document.querySelector('input[name="m"][value="' + P.get("m") + '"]'); if (r) r.checked = true; }
  if (P.get("s")) sec.value = P.get("s");
  if (P.get("c")) cat.value = P.get("c");
  if (P.get("s") || P.get("c")) $("more").open = true;

  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 120); };
  q.addEventListener("input", later);
  document.querySelectorAll('input[name="m"], #sec, #cat, #scope, #sort, #norm').forEach((el) => el.addEventListener("change", run));

  status.textContent = "جارٍ التحميل…";
  fetch("/search-index.json")
    .then((r) => r.json())
    .then((d) => { DATA = d; run(); })
    .catch(() => { status.textContent = "تعذّر تحميل فهرس البحث، حدّث الصفحة."; });
})();
