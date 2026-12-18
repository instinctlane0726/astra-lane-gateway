export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let body = {};
  try { body = await req.json(); } catch (e) {}
  const env = {
    base: process.env.OPENAI_BASE_URL || null,
    hasKey: !!process.env.OPENAI_API_KEY,
    gwBase: process.env.NETLIFY_AI_GATEWAY_BASE_URL || null,
    hasGwKey: !!process.env.NETLIFY_AI_GATEWAY_KEY
  };
  if (body.model === "__env") {
    return new Response(JSON.stringify({ env }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  const model = body.model || "gpt-6.3-astra";
  const messages = body.messages || [{ role: "user", content: body.prompt || "" }];
  const base = (process.env.OPENAI_BASE_URL || "https://api.netlify.com/v1").replace(/\/$/, "");
  const key = process.env.OPENAI_API_KEY || "";
  let out;
  try {
    const url = base.endsWith("/v1") ? base + "/chat/completions" : base + "/v1/chat/completions";
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({ model, messages })
    });
    const text = await r.text();
    let reply = "", usage = null;
    try { const j = JSON.parse(text); reply = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || ""; usage = j.usage || null; } catch (e) {}
    out = { ok: r.ok, status: r.status, model, usage, reply, raw: reply ? undefined : text.slice(0, 1500), url, env };
  } catch (e) {
    out = { ok: false, status: 0, model, error: String((e && e.message) || e), env };
  }
  return new Response(JSON.stringify(out), { status: 200, headers: { "Content-Type": "application/json" } });
};
export const config = { path: "/api/astra" };
