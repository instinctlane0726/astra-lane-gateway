exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }
  let body = {};
  try { body = JSON.parse(event.body || "{}"); } catch (e) {}
  const model = body.model || "gpt-6.3-astra";
  const messages = body.messages || [{ role: "user", content: body.prompt || "" }];
  const base = (process.env.OPENAI_BASE_URL || "https://api.netlify.com/v1").replace(/\/$/, "");
  const key = process.env.OPENAI_API_KEY || "";
  let out;
  try {
    const r = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({ model, messages })
    });
    const text = await r.text();
    let reply = "", usage = null;
    try { const j = JSON.parse(text); reply = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || ""; usage = j.usage || null; } catch (e) {}
    out = { ok: r.ok, status: r.status, model, reply, usage, raw: reply ? undefined : text.slice(0, 1200) };
  } catch (e) {
    out = { ok: false, status: 0, model, error: String((e && e.message) || e) };
  }
  return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(out) };
};
