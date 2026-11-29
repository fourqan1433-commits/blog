// عودة GitHub بعد الموافقة: نستبدل الرمز بمفتاح دخول ونسلّمه للوحة المشرف
const page = (status, content, origin) => `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body style="font-family:system-ui;padding:24px">
<p>${status === "success" ? "تم الدخول، يمكنك إغلاق هذه النافذة." : "تعذّر الدخول."}</p>
<script>
(function () {
  var msg = 'authorization:github:${status}:' + ${JSON.stringify(JSON.stringify(content))};
  function receive(e) {
    if (e.origin !== ${JSON.stringify(origin)}) return;
    window.opener.postMessage(msg, e.origin);
    window.removeEventListener('message', receive, false);
  }
  window.addEventListener('message', receive, false);
  window.opener && window.opener.postMessage('authorizing:github', ${JSON.stringify(origin)});
})();
</script></body></html>`;

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const html = (status, content) =>
    new Response(page(status, content, url.origin), {
      headers: { "content-type": "text/html; charset=utf-8", "Set-Cookie": "oauth_state=; Path=/api; Max-Age=0" },
    });

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = (request.headers.get("Cookie") || "").match(/oauth_state=([^;]+)/);
  if (!code || !state || !cookie || cookie[1] !== state) {
    return html("error", { message: "طلب غير صالح، أعد المحاولة." });
  }

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "user-agent": "taleb-ilm-blog" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_SECRET || env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/callback`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) {
    return html("error", { message: data.error_description || "تعذّر الحصول على مفتاح الدخول." });
  }
  return html("success", { token: data.access_token, provider: "github" });
}
