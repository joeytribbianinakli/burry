// Burry Tracker — Cloudflare Worker (FREE plan only: Workers free tier, Cache API, no KV/D1/R2, no paid services)
// Endpoints:
//   GET /13f              -> list of Scion 13F-HR filings (from SEC EDGAR submissions API)
//   GET /13f?accession=0001649339-25-000007 -> parsed holdings of that filing (exact qty/value, % computed client-side)
//   GET /feed             -> Michael Burry Substack RSS (proxied, for new-post detection)
//   GET /spy              -> SPY daily closes CSV (Stooq, proxied) for warning scores
// Deploy: Cloudflare dashboard > Workers & Pages > Create Worker > paste this file > Deploy.
// Then paste your worker URL (https://<name>.<account>.workers.dev) into the HTML app's Worker URL field.
const CIK = "0001649339"; // Scion Asset Management, LLC
// SEC requires a declared User-Agent with a real contact email, or EDGAR returns 403.
// Set it in Cloudflare: Worker > Settings > Variables > CONTACT_EMAIL = you@example.com
let UA = { "User-Agent": "BurryTracker personal use contact@example.com", "Accept-Encoding": "gzip, deflate" };
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const json = (obj, status = 200, cacheSec = 21600) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": `public, max-age=${cacheSec}` },
  });

async function cachedFetch(url, ttlSec) {
  const cache = caches.default;
  const key = new Request(url);
  let res = await cache.match(key);
  if (res) return res;
  res = await fetch(url, { headers: UA });
  if (res.ok) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set("Cache-Control", `public, max-age=${ttlSec}`);
    await cache.put(key, copy);
  }
  return res;
}

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<(?:[\\w-]+:)?${name}>([^<]*)</(?:[\\w-]+:)?${name}>`));
  return m ? m[1].trim() : "";
};

async function filings() {
  const r = await cachedFetch(`https://data.sec.gov/submissions/CIK${CIK}.json`, 21600);
  if (!r.ok) throw new Error(`EDGAR submissions HTTP ${r.status}`);
  const d = await r.json();
  const rec = d.filings.recent, out = [];
  for (let i = 0; i < rec.form.length; i++) {
    if (rec.form[i].startsWith("13F")) {
      out.push({
        form: rec.form[i],
        filingDate: rec.filingDate[i],
        reportDate: rec.reportDate[i],
        accession: rec.accessionNumber[i],
      });
    }
  }
  return { name: d.name, cik: CIK, fetchedAt: new Date().toISOString(), filings: out };
}

async function holdings(accession) {
  if (!/^\d{10}-\d{2}-\d{6}$/.test(accession)) throw new Error("Bad accession number");
  const nodash = accession.replace(/-/g, "");
  const base = `https://www.sec.gov/Archives/edgar/data/1649339/${nodash}`;
  // Find the information table filename from the filing index (usually infotable.xml)
  const idxRes = await cachedFetch(`${base}/index.json`, 86400);
  if (!idxRes.ok) throw new Error(`EDGAR index HTTP ${idxRes.status}`);
  const idx = await idxRes.json();
  const item = (idx.directory.item || []).find(
    (f) => /infotable.*\.xml$/i.test(f.name) || (/\.xml$/i.test(f.name) && !/primary_doc/i.test(f.name))
  );
  if (!item) throw new Error("No information table XML in filing");
  const xmlRes = await cachedFetch(`${base}/${item.name}`, 86400);
  if (!xmlRes.ok) throw new Error(`EDGAR infotable HTTP ${xmlRes.status}`);
  const xml = await xmlRes.text();
  const rows = [];
  for (const block of xml.match(/<(?:[\w-]+:)?infoTable>[\s\S]*?<\/(?:[\w-]+:)?infoTable>/g) || []) {
    rows.push({
      issuer: tag(block, "nameOfIssuer"),
      titleOfClass: tag(block, "titleOfClass"),
      cusip: tag(block, "cusip"),
      valueUSD: Number(tag(block, "value")) || 0, // as filed (whole dollars in current schema)
      quantity: Number(tag(block, "sshPrnamt")) || 0,
      quantityType: tag(block, "sshPrnamtType"), // SH = shares, PRN = principal
      putCall: tag(block, "putCall") || null, // "Put" | "Call" | null
      discretion: tag(block, "investmentDiscretion"),
    });
  }
  const total = rows.reduce((s, r) => s + r.valueUSD, 0);
  rows.sort((a, b) => b.valueUSD - a.valueUSD);
  return { accession, fetchedAt: new Date().toISOString(), totalValueUSD: total, count: rows.length, rows };
}

export default {
  async fetch(req, env) {
    if (env && env.CONTACT_EMAIL) UA = { "User-Agent": `BurryTracker personal use ${env.CONTACT_EMAIL}`, "Accept-Encoding": "gzip, deflate" };
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    try {
      if (url.pathname === "/13f") {
        const acc = url.searchParams.get("accession");
        return json(acc ? await holdings(acc) : await filings());
      }
      if (url.pathname === "/spy") {
        const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=max&interval=1d", { headers: { "User-Agent": "Mozilla/5.0" } });
        if (!r.ok) throw new Error(`Yahoo SPY HTTP ${r.status}`);
        const j = await r.json();
        const res = j.chart.result[0];
        const ts = res.timestamp, closes = res.indicators.quote[0].close;
        let csv = "Date,Open,High,Low,Close,Volume\n";
        for (let i = 0; i < ts.length; i++) {
          if (closes[i] == null) continue;
          csv += `${new Date(ts[i] * 1000).toISOString().slice(0, 10)},,,,${closes[i]},\n`;
        }
        return new Response(csv, {
          headers: { ...CORS, "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      }
      if (url.pathname === "/feed") {
        const r = await cachedFetch("https://michaeljburry.substack.com/feed", 3600);
        if (!r.ok) throw new Error(`Substack feed HTTP ${r.status}`);
        return new Response(await r.text(), {
          headers: { ...CORS, "Content-Type": "application/rss+xml", "Cache-Control": "public, max-age=3600" },
        });
      }
      return json({
        ok: true,
        service: "burry-tracker-worker (free plan)",
        endpoints: ["/13f", "/13f?accession=0001649339-25-000007", "/feed", "/spy"],
      }, 200, 60);
    } catch (e) {
      return json({ ok: false, error: String(e.message || e) }, 502, 60);
    }
  },
};
