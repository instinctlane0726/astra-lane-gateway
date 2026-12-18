export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let body = {};
  try { body = await req.json(); } catch (e) {}
  const env = {
    base: process.env.OPENAI_BASE_URL || null,
    hasKey: !!process.env.OPENAI_API_KEY
  };
  if (body.model === "__env") {
    return new Response(JSON.stringify({ env }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  const model = body.model || "gpt-6.3-astra";
  const messages = body.messages || [{ role: "user", content: body.prompt || "" }];
  const base = (process.env.OPENAI_BASE_URL || "").replace(/\/$/, "");
  const key = process.env.OPENAI_API_KEY || "";
  const url = base + "/v1/chat/completions";
  const upstream = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ model, messages, stream: true })
  });
  if (!upstream.ok) {
    const t = await upstream.text();
    return new Response(JSON.stringify({ ok: false, status: upstream.status, model, url, raw: t.slice(0, 1200) }),
      { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return new Response(upstream.body, { status: 200, headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
};
export const config = { path: "/api/astra" };
