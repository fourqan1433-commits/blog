// بداية تسجيل الدخول إلى لوحة المشرف عبر GitHub
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (!env.GITHUB_CLIENT_ID) {
    return new Response("لم يُضبط GITHUB_CLIENT_ID في إعدادات Cloudflare.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const state = crypto.randomUUID();
  const target = new URL("https://github.com/login/oauth/authorize");
  target.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  target.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  target.searchParams.set("scope", "repo,user");
  target.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      "Set-Cookie": `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
