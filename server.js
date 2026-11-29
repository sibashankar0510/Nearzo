// Nearzo backend: zero dependencies, no keys. Run: node server.js
const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000, FILE = path.join(__dirname, "data.json"), PUB = path.join(__dirname, "public");
const CATS = ["room", "bicycle", "phone", "furniture", "service"], ST = { room: "Occupied", service: "Booked" };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };
let db;
try { db = JSON.parse(fs.readFileSync(FILE)); } catch (e) { db = { listings: require("./seed"), deals: [] }; }
const save = () => fs.writeFileSync(FILE, JSON.stringify(db));
const send = (res, c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
const fail = (res, c, m) => send(res, c, { error: m });
const body = req => new Promise((ok, no) => {
  let s = "";
  req.on("data", d => { s += d; if (s.length > 2e6) { req.destroy(); no(); } });
  req.on("end", () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(); } });
});
// Seller seat: the owner. Seed (demo) listings have no real owner, so the buyer may play both sides.
const isSeller = (l, d, uid) => l.owner === uid || (l.owner === "seed" && d.buyer === uid);
const view = (d, uid) => {
  const l = db.listings.find(x => x.id === d.lid), { owner, ...pub } = l;
  return { ...d, buyer: undefined, listing: pub, canB: d.buyer === uid && !d.bConf, canS: isSeller(l, d, uid) && !d.sConf };
};

http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"), uid = String(req.headers["x-user"] || "").slice(0, 40), p = u.pathname;
    if (p.startsWith("/api/")) {
      if (!uid && p !== "/api/health") return fail(res, 400, "Missing X-User header");
      if (req.method === "GET" && p === "/api/health") return send(res, 200, { ok: true, listings: db.listings.length });

      if (req.method === "GET" && p === "/api/listings") {
        const q = u.searchParams, fac = (q.get("fac") || "").split(",").filter(Boolean), max = +q.get("max") || Infinity, cat = q.get("cat");
        const sc = l => fac.filter(f => l.fac.includes(f)).length;
        const r = q.get("mine")
          ? db.listings.filter(l => l.owner === uid).sort((a, b) => b.id - a.id)
          : db.listings.filter(l => l.status === "available" && (!cat || l.cat === cat) && l.price <= max).sort((a, b) => sc(b) - sc(a) || a.price - b.price);
        return send(res, 200, r.map(({ owner, ...l }) => l));
      }
      if (req.method === "POST" && p === "/api/listings") {
        const b = await body(req), price = +b.price, area = String(b.area || "").trim().slice(0, 40);
        if (!CATS.includes(b.cat) || !(price > 0) || !area) return fail(res, 400, "Item, area and price are required");
        const photos = (Array.isArray(b.photos) ? b.photos : []).filter(x => /^data:image\/jpeg;base64,/.test(x) && x.length < 3e5).slice(0, 3);
        const l = { id: Date.now(), cat: b.cat, area, price, fac: (b.fac || []).slice(0, 8).map(String), note: String(b.note || "").slice(0, 300), photos, status: "available", owner: uid };
        db.listings.unshift(l); save();
        const { owner, ...pub } = l; return send(res, 201, pub);
      }
      if (req.method === "GET" && p === "/api/deals") {
        const mine = db.deals.filter(d => { const l = db.listings.find(x => x.id === d.lid); return l && (d.buyer === uid || l.owner === uid); });
        return send(res, 200, mine.sort((a, b) => b.id - a.id).map(d => view(d, uid)));
      }
      if (req.method === "POST" && p === "/api/deals") {
        const b = await body(req), l = db.listings.find(x => x.id === +b.lid);
        if (!l || l.status !== "available") return fail(res, 404, "This listing is no longer available");
        if (l.owner === uid) return fail(res, 400, "This is your own listing");
        if (db.deals.some(d => d.lid === l.id && d.buyer === uid && !d.closed)) return fail(res, 409, "You already sent a request for this");
        const d = { id: Date.now(), lid: l.id, buyer: uid, bConf: false, sConf: false, closed: false };
        db.deals.push(d); save(); return send(res, 201, view(d, uid));
      }
      const m = p.match(/^\/api\/deals\/(\d+)\/confirm$/);
      if (req.method === "POST" && m) {
        const b = await body(req), d = db.deals.find(x => x.id == m[1]), l = d && db.listings.find(x => x.id === d.lid);
        if (!d) return fail(res, 404, "Deal not found");
        if (d.closed) return fail(res, 409, "This deal is closed");
        const w = b.role === "b" ? "b" : "s";
        if (w === "b" ? d.buyer !== uid : !isSeller(l, d, uid)) return fail(res, 403, "You can’t confirm for this side");
        d[w + "Conf"] = true;
        if (d.bConf && d.sConf) { l.status = ST[l.cat] || "Sold"; db.deals.forEach(x => { if (x.lid === l.id && x !== d) x.closed = true; }); }
        save(); return send(res, 200, view(d, uid));
      }
      return fail(res, 404, "Unknown endpoint");
    }
    const f = path.join(PUB, p === "/" ? "index.html" : p);
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return fail(res, 404, "Not found");
    res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  } catch (e) { fail(res, 400, "Bad request"); }
}).listen(PORT, () => console.log("Nearzo running on http://localhost:" + PORT));
