// Проміжний сервер для імпорту оцінок з «Нових знань».
// Кладеться в проєкт Vercel як api/nz.js. Пересилає запити лише на api-mobile.nz.ua, шлях лише /v1/...
// Нічого не зберігає і не записує в журнал.
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const path = String(b.path || "");
  if (!/^\/v1\/[a-z0-9\/_-]+$/i.test(path)) return res.status(400).json({ error: "path" });
  try {
    const headers = { "Content-Type": "application/json", "User-Agent": "IRC RESTClient" };
    if (b.token) headers.Authorization = "Bearer " + b.token;
    const r = await fetch("https://api-mobile.nz.ua" + path, {
      method: "POST",
      headers,
      body: JSON.stringify(b.body || {}),
    });
    const text = await r.text();
    return res.status(200).json({ status: r.status, body: text });
  } catch (e) {
    return res.status(200).json({ status: 0, error: String(e && e.message || e) });
  }
};
