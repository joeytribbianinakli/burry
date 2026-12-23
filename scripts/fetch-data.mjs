// Fetches live data into data/*.json. Run by GitHub Actions every 6 hours.
// 13F + feed + SPY are fetched. Current book (book.json) is NOT touched here:
// Burry's trades are paywalled prose with no API, so book.json is written by
// the Burry watch when he discloses a change, never hand-edited in the page.
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("data", { recursive: true });
const email = process.env.CONTACT_EMAIL || "contact@example.com";
const UA = { "User-Agent": `BurryTracker personal use ${email}`, "Accept-Encoding": "gzip, deflate" };
const WORKER = process.env.WORKER_URL || "https://burry.joeytribbianinakli.workers.dev";
async function getJSON(url) { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${url} HTTP ${r.status}`); return r.json(); }
const filings = await getJSON(`${WORKER}/13f`);
writeFileSync("data/filings.json", JSON.stringify(filings, null, 2));
const latest = filings.filings?.[0];
if (latest) {
  const holdings = await getJSON(`${WORKER}/13f?accession=${encodeURIComponent(latest.accession)}`);
  writeFileSync("data/holdings-latest.json", JSON.stringify(holdings, null, 2));
}
const feed = await fetch(`${WORKER}/feed`, { headers: UA });
if (feed.ok) writeFileSync("data/feed.xml", await feed.text());
for (const url of [`${WORKER}/spy`, "https://stooq.com/q/d/l/?s=spy.us&i=d"]) {
  try {
    const spy = await fetch(url, { headers: UA });
    const text = spy.ok ? await spy.text() : "";
    if (text.startsWith("Date,")) { writeFileSync("data/spy.csv", text); console.log("SPY rows:", text.split("\n").length); break; }
    console.log("SPY not CSV from", url);
  } catch (e) { console.log("SPY fetch failed", url, e.message); }
}
console.log("Fetched:", filings.filings?.length, "filings; latest", latest?.accession);
