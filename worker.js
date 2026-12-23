// @ts-nocheck
// Standalone Cloudflare Worker for the free plan. Paste this whole file.
// No KV, no paid features, no build step. The HTML page calls these routes:
// /filings  /table  /figi  /issuer  /quote
// Figures come from SEC EDGAR, OpenFIGI, the SEC ticker list, and Yahoo Finance.
// This file does not contain a portfolio.

const CIK = "1649339"
const CIK_PAD = "0001649339"
// No contact details. SEC accepts this User-Agent when it contains a URL; a bare name gets 403 on www.sec.gov.
const UA = "BurryTracker/1.0 (https://www.sec.gov)"
const DOLLAR_RULE = "2023-01-03"
const SEC_PLACE = {
  "AL": "ALABAMA",
  "AK": "ALASKA",
  "AZ": "ARIZONA",
  "AR": "ARKANSAS",
  "CA": "CALIFORNIA",
  "CO": "COLORADO",
  "CT": "CONNECTICUT",
  "DE": "DELAWARE",
  "DC": "DISTRICT OF COLUMBIA",
  "FL": "FLORIDA",
  "GA": "GEORGIA",
  "HI": "HAWAII",
  "ID": "IDAHO",
  "IL": "ILLINOIS",
  "IN": "INDIANA",
  "IA": "IOWA",
  "KS": "KANSAS",
  "KY": "KENTUCKY",
  "LA": "LOUISIANA",
  "ME": "MAINE",
  "MD": "MARYLAND",
  "MA": "MASSACHUSETTS",
  "MI": "MICHIGAN",
  "MN": "MINNESOTA",
  "MS": "MISSISSIPPI",
  "MO": "MISSOURI",
  "MT": "MONTANA",
  "NE": "NEBRASKA",
  "NV": "NEVADA",
  "NH": "NEW HAMPSHIRE",
  "NJ": "NEW JERSEY",
  "NM": "NEW MEXICO",
  "NY": "NEW YORK",
  "NC": "NORTH CAROLINA",
  "ND": "NORTH DAKOTA",
  "OH": "OHIO",
  "OK": "OKLAHOMA",
  "OR": "OREGON",
  "PA": "PENNSYLVANIA",
  "RI": "RHODE ISLAND",
  "SC": "SOUTH CAROLINA",
  "SD": "SOUTH DAKOTA",
  "TN": "TENNESSEE",
  "TX": "TEXAS",
  "X1": "UNITED STATES",
  "UT": "UTAH",
  "VT": "VERMONT",
  "VA": "VIRGINIA",
  "WA": "WASHINGTON",
  "WV": "WEST VIRGINIA",
  "WI": "WISCONSIN",
  "WY": "WYOMING",
  "A0": "ALBERTA, CANADA",
  "A1": "BRITISH COLUMBIA, CANADA",
  "A2": "MANITOBA, CANADA",
  "A3": "NEW BRUNSWICK, CANADA",
  "A4": "NEWFOUNDLAND, CANADA",
  "A5": "NOVA SCOTIA, CANADA",
  "A6": "ONTARIO, CANADA",
  "A7": "PRINCE EDWARD ISLAND, CANADA",
  "A8": "QUEBEC, CANADA",
  "A9": "SASKATCHEWAN, CANADA",
  "B0": "YUKON, CANADA",
  "Z4": "CANADA (Federal Level)",
  "B2": "AFGHANISTAN",
  "Y6": "ALAND ISLANDS",
  "B3": "ALBANIA",
  "B4": "ALGERIA",
  "B5": "AMERICAN SAMOA",
  "B6": "ANDORRA",
  "B7": "ANGOLA",
  "1A": "ANGUILLA",
  "B8": "ANTARCTICA",
  "B9": "ANTIGUA AND BARBUDA",
  "C1": "ARGENTINA",
  "1B": "ARMENIA",
  "1C": "ARUBA",
  "C3": "AUSTRALIA",
  "C4": "AUSTRIA",
  "1D": "AZERBAIJAN",
  "C5": "BAHAMAS",
  "C6": "BAHRAIN",
  "C7": "BANGLADESH",
  "C8": "BARBADOS",
  "1F": "BELARUS",
  "C9": "BELGIUM",
  "D1": "BELIZE",
  "G6": "BENIN",
  "D0": "BERMUDA",
  "D2": "BHUTAN",
  "D3": "BOLIVIA",
  "1E": "BOSNIA AND HERZEGOVINA",
  "B1": "BOTSWANA",
  "D4": "BOUVET ISLAND",
  "D5": "BRAZIL",
  "D6": "BRITISH INDIAN OCEAN TERRITORY",
  "D9": "BRUNEI DARUSSALAM",
  "E0": "BULGARIA",
  "X2": "BURKINA FASO",
  "E2": "BURUNDI",
  "E3": "CAMBODIA",
  "E4": "CAMEROON",
  "E8": "CAPE VERDE",
  "E9": "CAYMAN ISLANDS",
  "F0": "CENTRAL AFRICAN REPUBLIC",
  "F2": "CHAD",
  "F3": "CHILE",
  "F4": "CHINA",
  "F6": "CHRISTMAS ISLAND",
  "F7": "COCOS (KEELING) ISLANDS",
  "F8": "COLOMBIA",
  "F9": "COMOROS",
  "G0": "CONGO",
  "Y3": "CONGO, THE DEMOCRATIC REPUBLIC OF THE",
  "G1": "COOK ISLANDS",
  "G2": "COSTA RICA",
  "L7": "COTE D'IVOIRE",
  "1M": "CROATIA",
  "G3": "CUBA",
  "G4": "CYPRUS",
  "2N": "CZECH REPUBLIC",
  "G7": "DENMARK",
  "1G": "DJIBOUTI",
  "G9": "DOMINICA",
  "G8": "DOMINICAN REPUBLIC",
  "H1": "ECUADOR",
  "H2": "EGYPT",
  "H3": "EL SALVADOR",
  "H4": "EQUATORIAL GUINEA",
  "1J": "ERITREA",
  "1H": "ESTONIA",
  "H5": "ETHIOPIA",
  "H7": "FALKLAND ISLANDS (MALVINAS)",
  "H6": "FAROE ISLANDS",
  "H8": "FIJI",
  "H9": "FINLAND",
  "I0": "FRANCE",
  "I3": "FRENCH GUIANA",
  "I4": "FRENCH POLYNESIA",
  "2C": "FRENCH SOUTHERN TERRITORIES",
  "I5": "GABON",
  "I6": "GAMBIA",
  "2Q": "GEORGIA",
  "2M": "GERMANY",
  "J0": "GHANA",
  "J1": "GIBRALTAR",
  "J3": "GREECE",
  "J4": "GREENLAND",
  "J5": "GRENADA",
  "J6": "GUADELOUPE",
  "GU": "GUAM",
  "J8": "GUATEMALA",
  "Y7": "GUERNSEY",
  "J9": "GUINEA",
  "S0": "GUINEA-BISSAU",
  "K0": "GUYANA",
  "K1": "HAITI",
  "K4": "HEARD ISLAND AND MCDONALD ISLANDS",
  "X4": "HOLY SEE (VATICAN CITY STATE)",
  "K2": "HONDURAS",
  "K3": "HONG KONG",
  "K5": "HUNGARY",
  "K6": "ICELAND",
  "K7": "INDIA",
  "K8": "INDONESIA",
  "K9": "IRAN, ISLAMIC REPUBLIC OF",
  "L0": "IRAQ",
  "L2": "IRELAND",
  "Y8": "ISLE OF MAN",
  "L3": "ISRAEL",
  "L6": "ITALY",
  "L8": "JAMAICA",
  "M0": "JAPAN",
  "Y9": "JERSEY",
  "M2": "JORDAN",
  "1P": "KAZAKSTAN",
  "M3": "KENYA",
  "J2": "KIRIBATI",
  "M4": "KOREA, DEMOCRATIC PEOPLE'S REPUBLIC OF",
  "M5": "KOREA, REPUBLIC OF",
  "M6": "KUWAIT",
  "1N": "KYRGYZSTAN",
  "M7": "LAO PEOPLE'S DEMOCRATIC REPUBLIC",
  "1R": "LATVIA",
  "M8": "LEBANON",
  "M9": "LESOTHO",
  "N0": "LIBERIA",
  "N1": "LIBYAN ARAB JAMAHIRIYA",
  "N2": "LIECHTENSTEIN",
  "1Q": "LITHUANIA",
  "N4": "LUXEMBOURG",
  "N5": "MACAU",
  "1U": "MACEDONIA, THE FORMER YUGOSLAV REPUBLIC OF",
  "N6": "MADAGASCAR",
  "N7": "MALAWI",
  "N8": "MALAYSIA",
  "N9": "MALDIVES",
  "O0": "MALI",
  "O1": "MALTA",
  "1T": "MARSHALL ISLANDS",
  "O2": "MARTINIQUE",
  "O3": "MAURITANIA",
  "O4": "MAURITIUS",
  "2P": "MAYOTTE",
  "O5": "MEXICO",
  "1K": "MICRONESIA, FEDERATED STATES OF",
  "1S": "MOLDOVA, REPUBLIC OF",
  "O9": "MONACO",
  "P0": "MONGOLIA",
  "Z5": "MONTENEGRO",
  "P1": "MONTSERRAT",
  "P2": "MOROCCO",
  "P3": "MOZAMBIQUE",
  "E1": "MYANMAR",
  "T6": "NAMIBIA",
  "P5": "NAURU",
  "P6": "NEPAL",
  "P7": "NETHERLANDS",
  "P8": "NETHERLANDS ANTILLES",
  "1W": "NEW CALEDONIA",
  "Q2": "NEW ZEALAND",
  "Q3": "NICARAGUA",
  "Q4": "NIGER",
  "Q5": "NIGERIA",
  "Q6": "NIUE",
  "Q7": "NORFOLK ISLAND",
  "1V": "NORTHERN MARIANA ISLANDS",
  "Q8": "NORWAY",
  "P4": "OMAN",
  "R0": "PAKISTAN",
  "1Y": "PALAU",
  "1X": "PALESTINIAN TERRITORY, OCCUPIED",
  "R1": "PANAMA",
  "R2": "PAPUA NEW GUINEA",
  "R4": "PARAGUAY",
  "R5": "PERU",
  "R6": "PHILIPPINES",
  "R8": "PITCAIRN",
  "R9": "POLAND",
  "S1": "PORTUGAL",
  "PR": "PUERTO RICO",
  "S3": "QATAR",
  "S4": "REUNION",
  "S5": "ROMANIA",
  "1Z": "RUSSIAN FEDERATION",
  "S6": "RWANDA",
  "Z0": "SAINT BARTHELEMY",
  "U8": "SAINT HELENA",
  "U7": "SAINT KITTS AND NEVIS",
  "U9": "SAINT LUCIA",
  "Z1": "SAINT MARTIN",
  "V0": "SAINT PIERRE AND MIQUELON",
  "V1": "SAINT VINCENT AND THE GRENADINES",
  "Y0": "SAMOA",
  "S8": "SAN MARINO",
  "S9": "SAO TOME AND PRINCIPE",
  "T0": "SAUDI ARABIA",
  "T1": "SENEGAL",
  "Z2": "SERBIA",
  "T2": "SEYCHELLES",
  "T8": "SIERRA LEONE",
  "U0": "SINGAPORE",
  "2B": "SLOVAKIA",
  "2A": "SLOVENIA",
  "D7": "SOLOMON ISLANDS",
  "U1": "SOMALIA",
  "T3": "SOUTH AFRICA",
  "1L": "SOUTH GEORGIA AND THE SOUTH SANDWICH ISLANDS",
  "U3": "SPAIN",
  "F1": "SRI LANKA",
  "V2": "SUDAN",
  "V3": "SURINAME",
  "L9": "SVALBARD AND JAN MAYEN",
  "V6": "SWAZILAND",
  "V7": "SWEDEN",
  "V8": "SWITZERLAND",
  "V9": "SYRIAN ARAB REPUBLIC",
  "F5": "TAIWAN",
  "2D": "TAJIKISTAN",
  "W0": "TANZANIA, UNITED REPUBLIC OF",
  "W1": "THAILAND",
  "Z3": "TIMOR-LESTE",
  "W2": "TOGO",
  "W3": "TOKELAU",
  "W4": "TONGA",
  "W5": "TRINIDAD AND TOBAGO",
  "W6": "TUNISIA",
  "W8": "TURKEY",
  "2E": "TURKMENISTAN",
  "W7": "TURKS AND CAICOS ISLANDS",
  "2G": "TUVALU",
  "W9": "UGANDA",
  "2H": "UKRAINE",
  "C0": "UNITED ARAB EMIRATES",
  "X0": "UNITED KINGDOM",
  "2J": "UNITED STATES MINOR OUTLYING ISLANDS",
  "X3": "URUGUAY",
  "2K": "UZBEKISTAN",
  "2L": "VANUATU",
  "X5": "VENEZUELA",
  "Q1": "VIET NAM",
  "D8": "VIRGIN ISLANDS, BRITISH",
  "VI": "VIRGIN ISLANDS, U.S.",
  "X8": "WALLIS AND FUTUNA",
  "U5": "WESTERN SAHARA",
  "T7": "YEMEN",
  "Y4": "ZAMBIA",
  "Y5": "ZIMBABWE",
  "XX": "UNKNOWN"
}
const US = new Set(["AK","AL","AR","AZ","CA","CO","CT","DC","DE","FL","GA","HI","IA","ID","IL","IN","KS","KY","LA","MA","MD","ME","MI","MN","MO","MS","MT","NC","ND","NE","NH","NJ","NM","NV","NY","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VA","VT","WA","WI","WV","WY","X1"])
let tickerFile = ""

const BANDS = [
  [100, 999, "Agriculture"], [1000, 1499, "Materials"], [1311, 1389, "Energy"],
  [1500, 1799, "Industrials"], [2000, 2199, "Consumer Staples"], [2200, 2399, "Consumer Discretionary"], [2400, 2799, "Materials"],
  [2800, 2829, "Materials"], [2830, 2836, "Health Care"], [2840, 2899, "Consumer Staples"],
  [2900, 2999, "Energy"], [3000, 3569, "Industrials"], [3570, 3579, "Information Technology"],
  [3580, 3659, "Industrials"], [3660, 3679, "Information Technology"], [3680, 3769, "Industrials"],
  [3700, 3719, "Consumer Discretionary"], [3720, 3769, "Industrials"], [3770, 3799, "Consumer Discretionary"],
  [3800, 3899, "Health Care"], [3900, 3999, "Consumer Discretionary"], [4000, 4799, "Industrials"],
  [4800, 4899, "Communication Services"], [4900, 4999, "Utilities"], [5000, 5199, "Industrials"],
  [5200, 5399, "Consumer Discretionary"], [5400, 5499, "Consumer Staples"], [5500, 5599, "Consumer Discretionary"],
  [5600, 5699, "Consumer Discretionary"], [5700, 5999, "Consumer Discretionary"], [6000, 6799, "Financials"],
  [6500, 6552, "Real Estate"], [7000, 7369, "Industrials"], [7370, 7379, "Information Technology"],
  [7380, 7999, "Consumer Discretionary"], [8000, 8099, "Health Care"], [8100, 8199, "Industrials"],
  [8200, 8299, "Consumer Discretionary"], [8300, 8399, "Health Care"], [8400, 8999, "Industrials"],
]

const CURRENCY_SUFFIX = /(USD|EUR|GBP|PLN|CHF|JPY|CAD|AUD|HKD|SEK|NOK|DKK|ZAR|MXN|TRY|CNY|SGD|KRW|INR|BRL)$/

function cleanTicker(value) {
  if (!value) return null
  const s = String(value).trim().toUpperCase()
  if (!/^[A-Z0-9][A-Z0-9.\-]{0,8}$/.test(s)) return null
  return s
}

// A real US equity/ETF/ADR ticker: starts with a letter, letters plus optional class suffix, no currency suffix.
function usTicker(value) {
  const s = cleanTicker(value)
  if (!s) return null
  if (!/^[A-Z]{1,5}([.\/-][A-Z]{1,2})?$/.test(s)) return null
  if (s.length > 4 && CURRENCY_SUFFIX.test(s)) return null
  return s.replace(/\//g, ".")
}

function tickerInSecList(file, ticker) {
  if (!file || !ticker) return false
  const want = ticker.toLowerCase().replace(/[.\/]/g, "-")
  for (const line of file.split("\n")) {
    const [sym] = line.trim().split(/\s+/)
    if (sym === want) return true
  }
  return false
}

function classifySic(sic, description) {
  const n = Number(sic)
  if (!sic || !Number.isFinite(n) || n <= 0) return null
  const d = (description || "").toLowerCase()
  const keyword = [
    [/semiconductor|prepackaged software|computer programming|electronic computer|data processing/, "Information Technology"],
    [/pharmaceutical|biological product|medicinal|surgical|medical|hospital|health/, "Health Care"],
    [/crude petroleum|oil and gas|petroleum refining/, "Energy"],
    [/real estate/, "Real Estate"],
    [/electric services|natural gas distrib|water supply/, "Utilities"],
    [/telephone|broadcast|cable and other pay|radio/, "Communication Services"],
    [/commercial bank|savings institution|insurance|security broker|investment advice/, "Financials"],
  ]
  for (const [re, sector] of keyword) {
    if (re.test(d)) return { sector, rule: `SIC ${sic} description “${description}” matched ${sector}` }
  }
  let found = null
  for (const [lo, hi, sector] of BANDS) if (n >= lo && n <= hi) found = { sector, lo, hi }
  if (!found) return null
  return { sector: found.sector, rule: `SIC ${sic} is inside ${found.lo}–${found.hi} (${found.sector})` }
}

function countryFromCode(code) {
  if (!code) return null
  const key = String(code).trim().toUpperCase()
  const name = SEC_PLACE[key]
  if (!name) return null
  if (US.has(key) || name.toUpperCase() === "UNITED STATES") return { country: "United States", note: name }
  if (name.toUpperCase().includes("CANADA")) return { country: "Canada", note: name }
  const cleaned = name.replace(/\s*\(.*\)$/, "").toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase())
  return { country: cleaned, note: name }
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "cache-control": "public, max-age=120",
    },
  })
}

function decode(s) {
  return String(s || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\u0026amp;/g, "&")
    .replace(/\u0026lt;/g, "<")
    .replace(/\u0026gt;/g, ">")
    .replace(/\u0026quot;/g, '"')
    .replace(/\u0026apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
}

function tagText(block, name) {
  const re = new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i")
  const m = block.match(re)
  if (!m) return ""
  return decode(m[1].replace(/<[^>]+>/g, " "))
}

function num(s) {
  if (!s) return null
  const n = Number(String(s).replace(/,/g, "").trim())
  return Number.isFinite(n) ? n : null
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function retryDelay(res, attempt) {
  const ra = res.headers.get("retry-after")
  if (ra) {
    const secs = Number(ra)
    if (Number.isFinite(secs) && secs >= 0) return Math.min(secs * 1000, 10000)
    const at = Date.parse(ra)
    if (Number.isFinite(at)) return Math.min(Math.max(0, at - Date.now()), 10000)
  }
  return Math.min(600 * 2 ** attempt, 5000) + Math.floor(Math.random() * 200)
}

// Retries HTTP 429 and 503 up to 3 times with exponential backoff, honoring Retry-After.
async function fetchRetry(url, init = {}, retries = 3) {
  let res = null
  for (let attempt = 0; attempt <= retries; attempt++) {
    res = await fetch(url, init)
    if (res.status !== 429 && res.status !== 503) return res
    if (attempt < retries) await sleep(retryDelay(res, attempt))
  }
  return res
}

function httpError(label, status, url) {
  const err = new Error(status === 429 ? label + " 429 rate limited for " + url : label + " " + status + " for " + url)
  err.status = status
  return err
}

function isBlocked(err) {
  return !!err && (err.status === 429 || err.status === 403 || err.status === 503)
}

async function secGet(url) {
  const res = await fetchRetry(url, { headers: { "User-Agent": UA, Accept: "application/json, text/xml, text/plain, */*" } })
  if (!res.ok) {
    const err = new Error(`EDGAR ${res.status} for ${url}`)
    err.status = res.status
    throw err
  }
  return res.text()
}

function folder(accession) {
  return accession.replace(/-/g, "")
}

async function filings() {
  const url = `https://data.sec.gov/submissions/CIK${CIK_PAD}.json`
  const data = JSON.parse(await secGet(url))
  const recent = data.filings && data.filings.recent
  if (!recent || !recent.form) throw new Error("SEC submissions JSON had no filings list.")
  const byPeriod = new Map()
  for (let i = 0; i < recent.form.length; i++) {
    const form = recent.form[i] || ""
    if (form !== "13F-HR" && form !== "13F-HR/A") continue
    const period = recent.reportDate[i] || ""
    const filed = recent.filingDate[i] || ""
    const accession = recent.accessionNumber[i] || ""
    if (!period || !filed || !accession) continue
    const prev = byPeriod.get(period)
    if (!prev || filed > prev.filed || (filed === prev.filed && form.endsWith("/A"))) {
      const valueScale = filed < DOLLAR_RULE ? 1000 : 1
      byPeriod.set(period, {
        form, period, filed, accession, valueScale,
        scaleNote: valueScale === 1000
          ? "13F value is reported in thousands of dollars on filings submitted before 2023-01-03. Multiplied by 1,000."
          : "13F value is in dollars. Filings submitted on or after 2023-01-03 use whole dollars.",
        secUrl: `https://www.sec.gov/Archives/edgar/data/${CIK}/${folder(accession)}/${accession}-index.html`,
      })
    }
  }
  const list = [...byPeriod.values()].sort((a, b) => (a.period < b.period ? 1 : -1))
  return json({
    manager: data.name || "Scion Asset Management, LLC",
    cik: CIK_PAD,
    fetchedAt: new Date().toISOString(),
    source: { label: "SEC submissions", url, usedFor: "Filing list and manager name. An amendment replaces the original for that period." },
    filings: list,
  })
}

function groupOf(row) {
  const pc = (row.putCall || "").toLowerCase()
  if (pc === "put") return { v: "Put", src: "13F putCall field is Put", tag: "13F" }
  if (pc === "call") return { v: "Call", src: "13F putCall field is Call", tag: "13F" }
  if (/PREF|PFD|PREFERRED/i.test(row.title || "")) {
    return { v: "Preferred", src: `Grouped from 13F titleOfClass “${row.title}” because it contains PREF. putCall was blank.`, tag: "computed" }
  }
  return { v: "Common", src: `Grouped as common because 13F putCall is blank and titleOfClass is “${row.title || "blank"}”.`, tag: "computed" }
}

function parseRows(xml) {
  const blocks = xml.match(/<infoTable\b[^>]*>[\s\S]*?<\/infoTable>/gi) || []
  const map = new Map()
  for (const block of blocks) {
    const shares = num(tagText(block, "sshPrnamt"))
    const value = num(tagText(block, "value"))
    const cusip = tagText(block, "cusip").replace(/\s+/g, "").toUpperCase() || null
    const row = {
      issuer: tagText(block, "nameOfIssuer"),
      title: tagText(block, "titleOfClass"),
      cusip, value, shares,
      shareType: tagText(block, "sshPrnamtType") || "SH",
      putCall: tagText(block, "putCall"),
      discretion: tagText(block, "investmentDiscretion"),
      voteSole: num(tagText(block, "Sole")) ?? 0,
      voteShared: num(tagText(block, "Shared")) ?? 0,
      voteNone: num(tagText(block, "None")) ?? 0,
    }
    const incomplete = shares === null || value === null || !cusip
    const key = incomplete ? "incomplete|" + map.size : row.cusip + "|" + row.putCall + "|" + row.title
    const prev = map.get(key)
    if (!prev) map.set(key, row)
    else {
      prev.shares = prev.shares === null || row.shares === null ? null : prev.shares + row.shares
      prev.value = prev.value === null || row.value === null ? null : prev.value + row.value
      prev.voteSole += row.voteSole
      prev.voteShared += row.voteShared
      prev.voteNone += row.voteNone
    }
  }
  return [...map.values()]
}

async function table(url) {
  const accession = (url.searchParams.get("accession") || "").trim()
  const filed = (url.searchParams.get("filed") || "").trim()
  const wantCover = url.searchParams.get("cover") === "1"
  if (!/^\d{10}-\d{2}-\d{6}$/.test(accession)) {
    return json({ error: "accession is missing or not a 13F accession.", reported: false })
  }
  if (filed && !/^\d{4}-\d{2}-\d{2}$/.test(filed)) {
    return json({ error: "filed must be YYYY-MM-DD from the filings route.", reported: false })
  }
  const scale = filed && filed < DOLLAR_RULE ? 1000 : 1
  const scaleNote = scale === 1000
    ? "13F value × 1,000. This filing date is before 2023-01-03, when the SEC form used thousands of dollars."
    : filed
      ? "13F value left as printed. This filing date is on or after 2023-01-03 (whole dollars)."
      : "No filing date was passed, so the value was not scaled. Pass filed= from /filings."
  const base = `https://www.sec.gov/Archives/edgar/data/${CIK}/${folder(accession)}/`
  const names = ["infotable.xml", "form13fInfoTable.xml", "informationtable.xml"]
  let xml = ""
  let infoUrl = ""
  const tried = []
  const blocked = (err, stage) => {
    const st = err && err.status
    const label = st === 429 ? "EDGAR 429 rate limit" : st === 503 ? "EDGAR 503 unavailable" : "EDGAR " + st
    return json({ error: label + " while reading " + stage + " for " + accession + ". " + (err instanceof Error ? err.message : ""), status: st || null, reported: false, source: base }, st === 429 || st === 503 ? 429 : 403)
  }
  const looksLikeTable = (text) => /infoTable/i.test(text) && /nameOfIssuer/i.test(text)
  for (const name of names) {
    tried.push(name)
    try {
      const text = await secGet(base + name)
      if (looksLikeTable(text)) { xml = text; infoUrl = base + name; break }
    } catch (err) {
      if (isBlocked(err)) return blocked(err, name)
      /* 404: try the next filename */
    }
  }
  if (!xml) {
    // Fall back to the filing folder listing to find the actual information table file name.
    try {
      const listing = JSON.parse(await secGet(base + "index.json"))
      const items = (listing.directory && listing.directory.item) || []
      const candidates = items
        .map((it) => String(it.name || ""))
        .filter((n) => /\.xml$/i.test(n) && !/^primary_doc\.xml$/i.test(n) && !names.includes(n.toLowerCase()))
        .sort((a, b) => (/info/i.test(b) ? 1 : 0) - (/info/i.test(a) ? 1 : 0))
      for (const name of candidates) {
        tried.push(name)
        try {
          const text = await secGet(base + name)
          if (looksLikeTable(text)) { xml = text; infoUrl = base + name; break }
        } catch (err) {
          if (isBlocked(err)) return blocked(err, name)
        }
      }
    } catch (err) {
      if (isBlocked(err)) return blocked(err, "index.json")
    }
  }
  if (!xml) return json({ error: "No information table XML for " + accession + ". Tried: " + tried.join(", ") + " and the filing index.json.", reported: false, source: base }, 404)
  let coverValue = null
  let coverEntries = null
  let signer = null
  let coverError = null
  if (wantCover) {
    try {
      const cover = await secGet(base + "primary_doc.xml")
      const rawValue = num(tagText(cover, "tableValueTotal"))
      const rawEntries = num(tagText(cover, "tableEntryTotal"))
      if (rawValue !== null) coverValue = { v: rawValue * scale, src: `13F cover page tableValueTotal${scale === 1000 ? ", × 1,000" : ""}.`, tag: "13F" }
      if (rawEntries !== null) coverEntries = { v: rawEntries, src: "13F cover page tableEntryTotal.", tag: "13F" }
      const namesOnCover = [...cover.matchAll(/<name>([\s\S]*?)<\/name>/gi)].map((m) => decode(m[1] || ""))
      signer = namesOnCover.find((n) => /burry/i.test(n)) || null
    } catch (err) {
      coverValue = null
      if (isBlocked(err)) coverError = (err.status === 429 ? "EDGAR 429 rate limit" : "EDGAR " + err.status) + " while reading the cover page."
    }
  }
  const holdings = parseRows(xml).map((row) => {
    const group = groupOf(row)
    return {
      issuer: row.issuer || null, title: row.title || null, cusip: row.cusip,
      putCall: row.putCall || null, group: group.v, groupSrc: group.src, groupTag: group.tag,
      shares: row.shares, shareType: row.shareType, value: row.value === null ? null : row.value * scale, valueSrc: scaleNote,
      incomplete: row.shares === null || row.value === null || !row.cusip,
      discretion: row.discretion || null, voteSole: row.voteSole, voteShared: row.voteShared, voteNone: row.voteNone,
    }
  })
  const sum = holdings.reduce((s, h) => s + (typeof h.value === "number" ? h.value : 0), 0)
  const incompleteRows = holdings.filter((h) => h.incomplete).length
  return json({
    accession, filed: filed || null, infoUrl, incompleteRows, coverError,
    source: { label: "SEC 13F information table", url: infoUrl, usedFor: "Issuer, class, CUSIP, shares, value, put or call." },
    scale, scaleNote, signer, coverValue, coverEntries, sum,
    sumMatchesCover: coverValue ? Math.abs(coverValue.v - sum) < 1 : null,
    holdings,
  })
}

async function figi(url) {
  const cusips = (url.searchParams.get("cusips") || "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 10)
  if (!cusips.length) return json({ map: {}, source: "https://api.openfigi.com/v3/mapping" })
  const res = await fetchRetry("https://api.openfigi.com/v3/mapping", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": UA },
    body: JSON.stringify(cusips.map((id) => ({ idType: "ID_CUSIP", idValue: id }))),
  })
  if (!res.ok) return json({ error: "OpenFIGI " + res.status + ". Tickers left blank.", status: res.status, reported: false, map: {} }, res.status === 429 ? 429 : 200)
  const data = await res.json()
  let secList = ""
  try { secList = await loadTickers() } catch { secList = "" }
  const map = {}
  cusips.forEach((cusip, i) => {
    const rows = (data[i] && data[i].data) || []
    const name = (rows.find((r) => r.name) || {}).name || null
    let pick = null
    let how = ""
    const us = rows.filter((r) => r.exchCode === "US").map((r) => usTicker(r.ticker)).filter(Boolean)
    if (us.length) { pick = us[0]; how = "OpenFIGI US composite listing" }
    if (!pick) {
      const usx = rows.filter((r) => /^U[A-Z]$/.test(r.exchCode || "")).map((r) => usTicker(r.ticker)).filter(Boolean)
      if (usx.length) { pick = usx[0]; how = "OpenFIGI US exchange listing" }
    }
    if (!pick && secList) {
      for (const r of rows) {
        const raw = cleanTicker(r.ticker)
        if (!raw) continue
        const baseSym = CURRENCY_SUFFIX.test(raw) && raw.length > 4 ? raw.replace(CURRENCY_SUFFIX, "") : raw
        const cand = usTicker(baseSym)
        if (cand && tickerInSecList(secList, cand)) { pick = cand; how = "OpenFIGI symbol " + raw + " on exchange " + (r.exchCode || "?") + ", confirmed as " + cand + " in the SEC ticker list"; break }
      }
    }
    map[cusip] = pick
      ? { ticker: pick, name, src: "OpenFIGI mapped CUSIP " + cusip + (name ? " to " + name : "") + "; ticker " + pick + " from " + how + ".", tag: "OpenFIGI" }
      : { ticker: null, name, src: "No clean US ticker found for CUSIP " + cusip + (name ? " (" + name + ")" : "") + (rows.length ? "; OpenFIGI listed " + rows.length + " non-US or non-plain symbols" : "; OpenFIGI had no identifier match") + ".", tag: "missing" }
  })
  return json({ map, source: "https://api.openfigi.com/v3/mapping" })
}

async function loadTickers() {
  if (tickerFile) return tickerFile
  tickerFile = await secGet("https://www.sec.gov/include/ticker.txt")
  return tickerFile
}

function cikForTicker(file, ticker) {
  const want = ticker.trim().toLowerCase().replace(/[./]/g, "-")
  for (const line of file.split("\n")) {
    const [sym, cik] = line.trim().split(/\s+/)
    if (sym === want && cik) return cik
  }
  return null
}

async function issuer(url) {
  const raw = url.searchParams.get("ticker") || ""
  const ticker = cleanTicker(raw)
  if (!ticker) {
    return json({ ticker: raw, found: false, sector: null, country: null, sectorSrc: "No plain ticker, so the SEC SIC was not looked up.", countrySrc: "No plain ticker, so the SEC address was not looked up." })
  }
  let file = ""
  try { file = await loadTickers() }
  catch (err) {
    return json({ ticker, found: false, sectorSrc: `SEC ticker list failed (${err instanceof Error ? err.message : "error"}). Sector was not guessed.`, countrySrc: "Country was not guessed." })
  }
  const cik = cikForTicker(file, ticker)
  if (!cik) return json({ ticker, found: false, sector: null, country: null, sectorSrc: `Ticker ${ticker} is not in the SEC ticker list.`, countrySrc: `Ticker ${ticker} is not in the SEC ticker list.` })
  const subUrl = `https://data.sec.gov/submissions/CIK${cik.padStart(10, "0")}.json`
  let text = ""
  try { text = await secGet(subUrl) }
  catch (err) {
    return json({ ticker, found: false, sectorSrc: `SEC submissions for CIK ${cik} failed.`, countrySrc: `SEC submissions for CIK ${cik} failed.` })
  }
  const sic = (text.match(/"sic"\s*:\s*"([^"]*)"/) || [])[1] || ""
  const industry = (text.match(/"sicDescription"\s*:\s*"([^"]*)"/) || [])[1] || ""
  const biz = text.split('"business"')[1] || ""
  const state = (biz.match(/"stateOrCountry"\s*:\s*"([^"]*)"/) || [])[1] || ""
  const city = (biz.match(/"city"\s*:\s*"([^"]*)"/) || [])[1] || ""
  const place = countryFromCode(state)
  const classified = sic ? classifySic(sic, industry) : null
  return json({
    ticker, found: true, sic: sic || null, industry: industry || null,
    sector: classified ? classified.sector : null,
    sectorSrc: classified ? `Grouped from the SEC SIC. ${classified.rule}. Not a 13F field.` : "Sector not grouped because the SEC SIC was missing.",
    country: place ? place.country : null,
    countrySrc: place ? `SEC business address ${[city, state].filter(Boolean).join(", ")}. Code list name: ${place.note}.` : `SEC business address had no mappable country (state code ${state || "blank"}).`,
    src: subUrl,
  })
}

async function quote(url) {
  const raw = url.searchParams.get("symbol") || ""
  const symbol = cleanTicker(raw)
  if (!symbol) return json({ symbol: raw, price: null, src: "No plain ticker, so Yahoo Finance was not asked for a price.", tag: "missing" })
  const qurl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`
  const res = await fetchRetry(qurl, { headers: { "User-Agent": UA, Accept: "application/json" } })
  if (!res.ok) return json({ symbol, price: null, src: `Yahoo Finance chart returned ${res.status} for ${symbol}.`, tag: "missing" })
  const data = await res.json()
  const meta = data.chart && data.chart.result && data.chart.result[0] && data.chart.result[0].meta
  if (!meta || typeof meta.regularMarketPrice !== "number") return json({ symbol, price: null, src: `Yahoo Finance had no last price for ${symbol}.`, tag: "missing" })
  const asOf = meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date().toISOString()
  return json({
    symbol, price: meta.regularMarketPrice, currency: meta.currency || "USD", exchange: meta.exchangeName || null,
    changePct: typeof meta.regularMarketChangePercent === "number" ? meta.regularMarketChangePercent : null, asOf,
    src: `Yahoo Finance chart ${meta.exchangeName || ""} ${meta.currency || "USD"} as of ${asOf}. Live market price, not a 13F figure.`,
    tag: "Yahoo",
  })
}


// ---- Current / pre-13F reported trades -------------------------------------------------
// Official non-13F SEC filings by Scion (13D/13G, Form 3/4/5, 8-K) plus headlines from
// reputable financial outlets via Google News RSS. Nothing here is hardcoded trade data.
const OFFICIAL_FORMS = new Set(["SC 13D", "SC 13D/A", "SC 13G", "SC 13G/A", "SCHEDULE 13D", "SCHEDULE 13D/A", "SCHEDULE 13G", "SCHEDULE 13G/A", "3", "4", "4/A", "5", "8-K", "8-K/A"])
const NEWS_SOURCES = {
  "reuters": "Reuters", "bloomberg": "Bloomberg", "cnbc": "CNBC", "wall street journal": "WSJ", "wsj": "WSJ",
  "financial times": "Financial Times", "ft": "Financial Times", "marketwatch": "MarketWatch", "barron's": "Barron's", "barrons": "Barron's",
  "yahoo finance": "Yahoo Finance", "yahoo! finance": "Yahoo Finance", "investor's business daily": "Investor's Business Daily", "investors.com": "Investor's Business Daily",
  "seeking alpha": "Seeking Alpha",
}
const NEWS_DOMAINS = ["reuters.com", "bloomberg.com", "cnbc.com", "wsj.com", "ft.com", "marketwatch.com", "barrons.com", "finance.yahoo.com", "investors.com", "seekingalpha.com"]
const TRADE_WORDS = /\b(buy|buys|buying|bought|sell|sells|selling|sold|short|shorts|shorting|shorted|put|puts|call|calls|stake|stakes|position|positions|bet|bets|betting|long|exit|exits|exited|dump|dumps|dumped|trim|trims|trimmed|add|adds|added|disclos\w*|reveal\w*|portfolio|trade|trades|trading|shares|stock picks?|holdings?)\b/i

function reputableOutlet(sourceName, sourceUrl) {
  const name = String(sourceName || "").trim().toLowerCase()
  for (const [key, label] of Object.entries(NEWS_SOURCES)) {
    if (name === key || name.startsWith(key + " ") || name.endsWith(" " + key)) return label
  }
  try {
    const host = new URL(sourceUrl).hostname.toLowerCase()
    if (NEWS_DOMAINS.some((d) => host === d || host.endsWith("." + d))) return sourceName || host
  } catch {}
  return null
}

function inferAction(text) {
  const t = String(text || "").toLowerCase()
  const has = (re) => re.test(t)
  // "calls" is an option only in phrases like "Nvidia calls", "his calls", "to calls", "call options"; otherwise it is the verb "says".
  const callOpt = (has(/\bcall options?\b/) || has(/\b(to|his|her|its|nvidia|nvda) calls\b/)) && !has(/\b(burry|he) calls\b/)
  const putOpt = has(/\bputs?\b/) && !has(/\bputs? (its|the|his|their)\b/)
  if (putOpt && callOpt) return "Put/Call"
  if (has(/\b(exit|exits|exited|closes?|closed|sold|sells|selling|dumps?|dumped|ditched|unwind\w*)\b/)) return "Exit"
  if (putOpt) return "Put"
  if (callOpt) return "Call"
  if (has(/\b(short|shorts|shorting|shorted|short bet|bets? against|betting against)\b/)) return "Short"
  if (has(/\bstocks? to buy\b/) && !has(/\bburry (is )?buy/)) return "Reported"
  if (has(/\b(buys?|buying|bought|adds?|added|goes long|going long)\b/)) return "Buy"
  if (has(/\b(stake|stakes)\b/)) return "Stake"
  return "Reported"
}

function xmlUnescape(s) {
  return decode(String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"))
}

function rssItems(xml) {
  return (xml.match(/<item\b[\s\S]*?<\/item>/gi) || []).map((block) => {
    const pick = (name) => {
      const m = block.match(new RegExp("<" + name + "\\b[^>]*>([\\s\\S]*?)</" + name + ">", "i"))
      return m ? xmlUnescape(m[1]) : ""
    }
    const src = block.match(/<source\b([^>]*)>([\s\S]*?)<\/source>/i)
    const srcUrl = src ? ((src[1].match(/url="([^"]+)"/i) || [])[1] || "") : ""
    return { title: pick("title"), link: pick("link"), pubDate: pick("pubDate"), description: pick("description"), sourceName: src ? xmlUnescape(src[2]) : "", sourceUrl: srcUrl }
  })
}

function isoDate(s) {
  const t = Date.parse(s)
  return Number.isFinite(t) ? new Date(t).toISOString() : null
}

async function officialOtherFilings() {
  const url = "https://data.sec.gov/submissions/CIK" + CIK_PAD + ".json"
  const data = JSON.parse(await secGet(url))
  const recent = (data.filings && data.filings.recent) || {}
  const out = []
  for (let i = 0; i < (recent.form || []).length; i++) {
    const form = String(recent.form[i] || "").toUpperCase()
    if (!OFFICIAL_FORMS.has(form)) continue
    const accession = recent.accessionNumber[i] || ""
    const doc = String(recent.primaryDocument[i] || "").replace(/^xsl[^/]*\//, "")
    out.push({
      date: recent.filingDate[i] || null,
      source: "SEC " + recent.form[i],
      sourceType: "Official SEC Filing",
      form: recent.form[i],
      title: "SEC " + recent.form[i] + " filed by " + (data.name || "Scion Asset Management") + (recent.reportDate[i] ? " (period " + recent.reportDate[i] + ")" : ""),
      url: "https://www.sec.gov/Archives/edgar/data/" + CIK + "/" + folder(accession) + "/" + (doc || accession + "-index.html"),
      indexUrl: "https://www.sec.gov/Archives/edgar/data/" + CIK + "/" + folder(accession) + "/" + accession + "-index.html",
      action: form.includes("13D") || form.includes("13G") ? "Stake" : "Reported",
      qty: null, value: null, weight: null,
      accession,
    })
  }
  // Full-text search catches filings that name Scion but are indexed elsewhere; keep only filings where Scion is a filer.
  try {
    const q = encodeURIComponent('"Scion Asset Management"')
    const res = await fetchRetry("https://efts.sec.gov/LATEST/search-index?q=" + q, { headers: { "User-Agent": UA, Accept: "application/json" } })
    if (res.ok) {
      const hits = ((await res.json()).hits || {}).hits || []
      for (const h of hits) {
        const s = h._source || {}
        const form = String(s.form || "").toUpperCase()
        if (!OFFICIAL_FORMS.has(form)) continue
        if (!(s.ciks || []).map(String).includes(CIK_PAD)) continue
        const [adsh, file] = String(h._id || "").split(":")
        if (!adsh || out.some((o) => o.accession === adsh)) continue
        out.push({
          date: s.file_date || null, source: "SEC " + s.form, sourceType: "Official SEC Filing", form: s.form,
          title: "SEC " + s.form + ": " + (s.display_names || []).join(" / "),
          url: "https://www.sec.gov/Archives/edgar/data/" + CIK + "/" + folder(adsh) + "/" + (file || adsh + "-index.html"),
          indexUrl: "https://www.sec.gov/Archives/edgar/data/" + CIK + "/" + folder(adsh) + "/" + adsh + "-index.html",
          action: form.includes("13D") || form.includes("13G") ? "Stake" : "Reported",
          qty: null, value: null, weight: null, accession: adsh,
        })
      }
    }
  } catch {}
  return out
}

async function newsItems() {
  const query = '("' + "Michael Burry" + '" OR "' + "Scion Asset Management" + '") when:180d'
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-US&gl=US&ceid=US:en"
  const res = await fetchRetry(url, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" } })
  if (!res.ok) throw httpError("Google News RSS", res.status, url)
  const items = rssItems(await res.text())
  const out = []
  let droppedOutlet = 0
  let droppedTopic = 0
  for (const it of items) {
    const outlet = reputableOutlet(it.sourceName, it.sourceUrl)
    if (!outlet) { droppedOutlet++; continue }
    const title = it.title.replace(/\s+-\s+[^-]+$/, "").trim() || it.title
    if (!/burry|scion/i.test(it.title) || !TRADE_WORDS.test(title)) { droppedTopic++; continue }
    out.push({
      date: isoDate(it.pubDate),
      source: outlet,
      sourceType: "Reputable Financial News",
      _text: title + " " + stripHtml(it.description),
      title,
      url: it.link,
      action: inferAction(title),
      qty: null, value: null, weight: null,
    })
  }
  return { items: out, feed: url, total: items.length, droppedOutlet, droppedTopic }
}

// Official public RSS feed of Michael Burry's Substack "Cassandra Unchained". Public feed only; no paywall bypass.
const SUBSTACK_FEED = "https://michaeljburry.substack.com/feed"

function stripHtml(s) {
  return decode(String(s || "").replace(/<[^>]+>/g, " "))
}

async function substackItems() {
  const res = await fetchRetry(SUBSTACK_FEED, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" } })
  if (!res.ok) throw httpError("Substack RSS", res.status, SUBSTACK_FEED)
  const xml = await res.text()
  const encoded = (xml.match(/<item\b[\s\S]*?<\/item>/gi) || []).map((b) => {
    const m = b.match(/<content:encoded\b[^>]*>([\s\S]*?)<\/content:encoded>/i)
    return m ? stripHtml(xmlUnescape(m[1])).replace(/\s+/g, " ").trim() : ""
  })
  return rssItems(xml).map((it, idx) => {
    const title = it.title.trim()
    const excerpt = stripHtml(it.description).slice(0, 280)
    const body = encoded[idx] || ""
    return {
      date: isoDate(it.pubDate),
      source: "Michael Burry Substack",
      sourceType: "Official Substack (Public Feed)",
      title: excerpt && excerpt !== title ? title + " — " + excerpt : title,
      url: it.link,
      action: inferAction(title + " " + excerpt),
      qty: null, value: null, weight: null,
      pendingLabel: "Not available (paywalled / pending 13F)",
      _text: title + " " + excerpt + " " + body,
    }
  }).filter((it) => it.title && it.url)
}


// ---- Qualitative / reported size wording (live text only; never turned into an exact weight) ----
const NUMWORD = { three: "3", four: "4", five: "5", ten: "10" }
const normNum = (w) => NUMWORD[String(w).toLowerCase()] || String(w)

function extractWeightNote(text) {
  const t = String(text || "").replace(/\s+/g, " ")
  let m
  if ((m = t.match(/\b(\d+(?:\.\d+)?)\s?%\s+(?:stake|ownership|interest|of\s+(?:the\s+)?(?:class|company|shares|outstanding))\b/i))) {
    return { weightNote: m[1] + "% " + m[0].replace(/^[\d.\s%]+/, "").trim().toLowerCase(), weightNoteKind: "reported_pct", weightPhrase: m[0] }
  }
  if ((m = t.match(/\b(?:largest|biggest)\s+(?:[A-Za-z]+\s+){0,2}?(holding|position)\b/i)) || (m = t.match(/\b(?:largest|biggest)\s+(holding|position)\s+in\s+([A-Za-z ]{2,30}?)(?=[,.;:]|\s+(?:and|has|is|was)\b)/i))) {
    const phrase = m[0]
    const inHong = t.slice(m.index, m.index + phrase.length + 30).match(/\bin\s+(Hong Kong|China|Japan|[A-Z][a-z]+)\b/)
    return { weightNote: phrase.replace(/\b\w/g, (c) => c.toUpperCase()) + (inHong && !/\bin\b/i.test(phrase) ? " in " + inHong[1] : ""), weightNoteKind: "qualitative", weightPhrase: phrase }
  }
  if ((m = t.match(/\bone of\s+(?:my|his|her|the)?\s*(three|four|five|ten|\d+)\s+largest\s+(?:holdings|positions)\b/i))) {
    return { weightNote: "One of " + normNum(m[1]) + " largest", weightNoteKind: "qualitative", weightPhrase: m[0] }
  }
  if ((m = t.match(/\b(?:among|amongst)\s+(?:my|his|her|the\s+)?top\s+(?:(\d+|three|four|five|ten)\s+)?(?:holdings|positions)\b/i))) {
    return { weightNote: m[1] ? "Among top " + normNum(m[1]) : "Among top positions", weightNoteKind: "qualitative", weightPhrase: m[0] }
  }
  if ((m = t.match(/\btop[- ]?(three|four|five|ten|\d+)\s+(?:largest\s+)?(?:holdings?|positions?)\b/i))) {
    return { weightNote: "Top " + normNum(m[1]), weightNoteKind: "qualitative", weightPhrase: m[0] }
  }
  if ((m = t.match(/\btop\s+(?:holding|position)\b/i))) return { weightNote: "Top position", weightNoteKind: "qualitative", weightPhrase: m[0] }
  if ((m = t.match(/\bfull\s+position\b/i))) return { weightNote: "Full position", weightNoteKind: "qualitative", weightPhrase: m[0] }
  if ((m = t.match(/\bcore\s+(?:position|holding)\b/i))) return { weightNote: "Core position", weightNoteKind: "qualitative", weightPhrase: m[0] }
  if ((m = t.match(/\bmajor\s+(?:stake|position|holding)\b/i))) return { weightNote: "Major stake", weightNoteKind: "qualitative", weightPhrase: m[0] }
  if ((m = t.match(/\bbig\s+bet\b/i))) return { weightNote: "Big bet", weightNoteKind: "qualitative", weightPhrase: m[0] }
  if ((m = t.match(/\bsmall\s+(?:position|holding|stake)\b/i))) return { weightNote: "Small position", weightNoteKind: "qualitative", weightPhrase: m[0] }
  return { weightNote: null, weightNoteKind: null, weightPhrase: null }
}

function extractSizeNote(text) {
  const t = String(text || "").replace(/\s+/g, " ")
  let m
  if ((m = t.match(/\b(\d[\d,]*(?:\.\d+)?\s*(?:million|billion|thousand|M|K)?)\s+(?:shares|ADRs|units)\b/i))) {
    // Only a position size when the sentence talks about owning/buying/selling, not trading volume.
    const ctx = t.slice(Math.max(0, m.index - 80), m.index + m[0].length + 40)
    if (/\b(bought|buys|owns|owned|held|holds|holding|stake|position|sold|sells|acquired|purchased)\b/i.test(ctx) && !/\bvolume\b/i.test(ctx)) return m[0].trim()
  }
  if ((m = t.match(/\$\s?\d[\d.,]*\s*(?:million|billion|M|B|K)?\s+(?:stake|position|bet)\b/i))) return m[0].trim()
  if ((m = t.match(/\b(?:stake|position|bet)\s+(?:worth|valued at|of)\s+(\$\s?\d[\d.,]*\s*(?:million|billion|M|B|K)?)/i))) return m[0].trim()
  return null
}

function sizeFields(item, text) {
  const w = extractWeightNote(text)
  const day = item.date ? String(item.date).slice(0, 10) : null
  return {
    weightNote: w.weightNote,
    weightNoteKind: w.weightNoteKind,
    weightPhrase: w.weightPhrase,
    weightSource: w.weightNote ? { name: item.source, date: day, url: item.url } : null,
    sizeNote: extractSizeNote(text),
  }
}

async function filingSizeFields(item) {
  const none = { weightNote: null, weightNoteKind: null, weightPhrase: null, weightSource: null, sizeNote: null }
  try {
    const res = await fetchRetry(item.url, { headers: { "User-Agent": UA, Accept: "text/html, text/plain, */*" } })
    if (!res.ok) return none
    const text = stripHtml(await res.text()).replace(/\s+/g, " ")
    const pcts = []
    for (const m of text.matchAll(/PERCENT OF CLASS REPRESENTED BY AMOUNT IN ROW \(?11\)?\s*(\d+(?:\.\d+)?)\s?%/gi)) if (!pcts.includes(m[1])) pcts.push(m[1])
    const shares = []
    for (const m of text.matchAll(/AGGREGATE AMOUNT BENEFICIALLY OWNED BY EACH REPORTING PERSON\s*([\d,]+)/gi)) if (!shares.includes(m[1])) shares.push(m[1])
    const day = item.date ? String(item.date).slice(0, 10) : null
    return {
      ...none,
      weightNote: pcts.length ? pcts.map((p) => p + "%").join(" / ") + " of class" : null,
      weightNoteKind: pcts.length ? "reported_pct" : null,
      weightPhrase: pcts.length ? "Percent of class represented by amount in row (11)" : null,
      weightSource: pcts.length ? { name: item.source, date: day, url: item.url } : null,
      sizeNote: shares.length ? shares.map((s) => s).join(" / ") + " shares (beneficially owned)" : null,
    }
  } catch { return none }
}

async function reported() {
  const errors = []
  let official = []
  let news = { items: [], total: 0 }
  let latest13F = null
  try {
    const sub = JSON.parse(await secGet("https://data.sec.gov/submissions/CIK" + CIK_PAD + ".json"))
    const forms = (sub.filings && sub.filings.recent && sub.filings.recent.form) || []
    const dates = sub.filings.recent.filingDate || []
    for (let i = 0; i < forms.length; i++) if (forms[i] === "13F-HR" || forms[i] === "13F-HR/A") { if (!latest13F || dates[i] > latest13F.filed) latest13F = { filed: dates[i], period: sub.filings.recent.reportDate[i] } }
  } catch (err) { errors.push("SEC submissions: " + (err instanceof Error ? err.message : "failed")) }
  try { official = await officialOtherFilings() } catch (err) { errors.push("SEC filings: " + (err instanceof Error ? err.message : "failed")) }
  try { news = await newsItems() } catch (err) { errors.push("News RSS: " + (err instanceof Error ? err.message : "failed")) }
  let substack = []
  try { substack = await substackItems() } catch (err) { errors.push("Substack RSS: " + (err instanceof Error ? err.message : "failed")) }
  const seen = new Set()
  const items = []
  for (const it of [...official, ...substack, ...news.items]) {
    const key = it.accession ? "acc:" + it.accession : "t:" + it.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
    const linkKey = "u:" + it.url
    if (seen.has(key) || seen.has(linkKey)) continue
    seen.add(key); seen.add(linkKey)
    const day = it.date ? String(it.date).slice(0, 10) : null
    const { _text, ...rest } = it
    const size = it.sourceType === "Official SEC Filing" && /13[DG]/i.test(it.form || "") ? await filingSizeFields(it) : sizeFields(it, _text || it.title)
    items.push({ ...rest, ...size, afterLatest13F: !!(latest13F && day && day > latest13F.filed) })
  }
  items.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
  return json({
    fetchedAt: new Date().toISOString(),
    latest13F,
    note: "Quantities, values, and weights are only shown when an official filing states them. Otherwise they are Not available (pending 13F). News items are reports, not official filings.",
    counts: { official: items.filter((i) => i.sourceType === "Official SEC Filing").length, news: items.filter((i) => i.sourceType === "Reputable Financial News").length, substack: items.filter((i) => i.sourceType === "Official Substack (Public Feed)").length, newsFeedItems: news.total, droppedNonReputable: news.droppedOutlet || 0, droppedNotTradeRelated: news.droppedTopic || 0 },
    sources: [
      { label: "SEC EDGAR submissions", url: "https://data.sec.gov/submissions/CIK" + CIK_PAD + ".json" },
      { label: "SEC EDGAR full-text search", url: "https://efts.sec.gov/LATEST/search-index" },
      { label: "Google News RSS (filtered to reputable financial outlets)", url: news.feed || "https://news.google.com/rss/search" },
      { label: "Michael Burry Substack public RSS (Cassandra Unchained)", url: SUBSTACK_FEED },
    ],
    errors,
    items,
  }, items.length || !errors.length ? 200 : 502)
}

// ---- Market comments: SPY daily closes (Yahoo Finance chart API) and scored comments ----
const SPY_URL = "https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=10y&interval=1d"
let spyCache = null

async function spySeries() {
  if (spyCache && Date.now() - spyCache.at < 30 * 60 * 1000) return spyCache
  const res = await fetchRetry(SPY_URL, { headers: { "User-Agent": "Mozilla/5.0 BurryTracker/1.0", Accept: "application/json" } })
  if (!res.ok) throw httpError("Yahoo Finance SPY chart", res.status, SPY_URL)
  const data = await res.json()
  const r = data && data.chart && data.chart.result && data.chart.result[0]
  if (!r || !Array.isArray(r.timestamp)) throw new Error("Yahoo Finance SPY chart returned no daily series.")
  const closes = (r.indicators && r.indicators.adjclose && r.indicators.adjclose[0] && r.indicators.adjclose[0].adjclose) || (r.indicators && r.indicators.quote && r.indicators.quote[0] && r.indicators.quote[0].close) || []
  const days = []
  for (let i = 0; i < r.timestamp.length; i++) {
    const c = closes[i]
    if (typeof c !== "number" || !Number.isFinite(c)) continue
    days.push({ date: new Date((r.timestamp[i] - 5 * 3600) * 1000).toISOString().slice(0, 10), close: Math.round(c * 100) / 100 })
  }
  if (!days.length) throw new Error("Yahoo Finance SPY chart returned no closes.")
  spyCache = { at: Date.now(), days, adjusted: !!(r.indicators && r.indicators.adjclose) }
  return spyCache
}

async function spyHistory() {
  try {
    const s = await spySeries()
    return json({ symbol: "SPY", source: { label: "Yahoo Finance chart API", url: SPY_URL }, adjustedClose: s.adjusted, fetchedAt: new Date(s.at).toISOString(), first: s.days[0].date, last: s.days[s.days.length - 1], count: s.days.length, days: s.days })
  } catch (err) {
    return json({ error: "SPY history unavailable: " + (err instanceof Error ? err.message : "failed"), days: [] }, 502)
  }
}

const pctRound = (x) => Math.round(x * 1000) / 10

function scoreSpy(days, iso) {
  const none = { twelveMo: null, twelveMoStatus: "Unavailable", worst: null, worstStatus: "Unavailable", since: null, sinceStatus: "Unavailable" }
  if (!days || !iso) return none
  const day = String(iso).slice(0, 10)
  if (day < days[0].date) return none
  let base = -1
  for (let i = 0; i < days.length; i++) { if (days[i].date <= day) base = i; else break }
  if (base < 0) return none
  const last = days.length - 1
  const d = new Date(day + "T00:00:00Z")
  d.setUTCFullYear(d.getUTCFullYear() + 1)
  const target = d.toISOString().slice(0, 10)
  const complete = days[last].date >= target
  const windowEnd = complete ? target : days[last].date
  let worst = 0
  for (let i = base; i < days.length && days[i].date <= windowEnd; i++) worst = Math.min(worst, days[i].close / days[base].close - 1)
  let end12 = -1
  if (complete) for (let i = 0; i < days.length; i++) { if (days[i].date <= target) end12 = i; else break }
  return {
    baseDate: days[base].date,
    baseClose: days[base].close,
    twelveMo: complete && end12 >= 0 ? pctRound(days[end12].close / days[base].close - 1) : null,
    twelveMoStatus: complete ? "ok" : "Not yet",
    worst: pctRound(worst),
    worstStatus: complete ? "ok" : "so far",
    since: pctRound(days[last].close / days[base].close - 1),
    sinceStatus: "ok",
    latestDate: days[last].date,
  }
}

const COMMENT_WORDS = /\b(warn\w*|bubble|crash\w*|burst|collapse|bear market|recession|overvalued|undervalued|said|says|wrote|writes|posted|posts|tweet\w*|interview|told|predict\w*|forecast\w*|outlook|market comments?|substack|danger\w*|risk\w*|calling|fear\w*|concern\w*|worries|worried)\b/i

async function commentNews() {
  const query = '("Michael Burry" OR "Scion Asset Management") (warning OR warns OR warned OR bubble OR crash OR said OR says OR wrote OR posted OR tweet OR interview OR Substack OR "X post" OR outlook) when:365d'
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-US&gl=US&ceid=US:en"
  const res = await fetchRetry(url, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" } })
  if (!res.ok) throw httpError("Google News RSS", res.status, url)
  const items = rssItems(await res.text())
  const out = []
  for (const it of items) {
    const outlet = reputableOutlet(it.sourceName, it.sourceUrl)
    if (!outlet) continue
    const title = it.title.replace(/\s+-\s+[^-]+$/, "").trim() || it.title
    if (!/burry|scion/i.test(it.title) || !COMMENT_WORDS.test(title)) continue
    const his = /\b(said|says|wrote|writes|posted|posts|tweeted|tweets|told|warns|warned|warning|predicts|predicted|calls)\b/i.test(title) && /burry/i.test(title) && !/\b(filing|13F|disclos\w*|portfolio)\b/i.test(title)
    const platform = /\b(tweet\w*|on X|x post|twitter)\b/i.test(title) ? "X" : /substack/i.test(title) ? "Substack" : "News"
    out.push({ date: isoDate(it.pubDate), source: outlet, platform, badge: his ? "His words" : "Press / Filing", title, excerpt: null, url: it.link })
  }
  return { items: out, feed: url }
}

async function comments() {
  const errors = []
  let days = null
  try { days = (await spySeries()).days } catch (err) { errors.push("SPY history: " + (err instanceof Error ? err.message : "failed")) }
  let substack = []
  try {
    substack = (await substackItems()).map((it) => ({
      date: it.date, source: "Michael Burry Substack", platform: "Substack", badge: "His words",
      title: it.title.split(" — ")[0], excerpt: it.title.includes(" — ") ? it.title.split(" — ").slice(1).join(" — ") : null, url: it.url,
    }))
  } catch (err) { errors.push("Substack RSS: " + (err instanceof Error ? err.message : "failed")) }
  let news = { items: [] }
  try { news = await commentNews() } catch (err) { errors.push("News RSS: " + (err instanceof Error ? err.message : "failed")) }
  let filings = []
  try {
    filings = (await officialOtherFilings()).map((it) => ({ date: it.date, source: it.source, platform: "Filing", badge: "Press / Filing", title: it.title, excerpt: null, url: it.url }))
  } catch (err) { errors.push("SEC filings: " + (err instanceof Error ? err.message : "failed")) }
  const seen = new Set()
  const items = []
  for (const it of [...substack, ...news.items, ...filings]) {
    const key = it.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
    if (!it.url || seen.has(key) || seen.has(it.url)) continue
    seen.add(key); seen.add(it.url)
    items.push({ ...it, spy: scoreSpy(days, it.date) })
  }
  items.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
  return json({
    fetchedAt: new Date().toISOString(),
    note: "SPY scores use Yahoo Finance SPY daily closes: the close on or before the item date is the base. 12 mo later is the SPY change to the close on or before the date 12 months later. Worst in 12 mo is the lowest SPY close within 12 months after the item date versus the base close (0% if SPY never closed below it). SPY since runs to the latest close. X/Twitter posts are not fetched directly (no free unauthenticated feed); X statements appear only when reputable news reports them.",
    spy: days ? { first: days[0].date, latest: days[days.length - 1] } : null,
    counts: { hisWords: items.filter((i) => i.badge === "His words").length, pressFiling: items.filter((i) => i.badge === "Press / Filing").length, substack: substack.length, news: news.items.length, filings: filings.length },
    sources: [
      { label: "Michael Burry Substack public RSS", url: SUBSTACK_FEED },
      { label: "Google News RSS (reputable financial outlets)", url: news.feed || "https://news.google.com/rss/search" },
      { label: "SEC EDGAR submissions", url: "https://data.sec.gov/submissions/CIK" + CIK_PAD + ".json" },
      { label: "Yahoo Finance SPY daily closes", url: SPY_URL },
    ],
    errors,
    items,
  }, items.length || !errors.length ? 200 : 502)
}

async function handle(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-max-age": "86400" } })
  }
  if (request.method !== "GET") return json({ error: "GET only." }, 405)
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/+$/, "") || "/"
  try {
    if (path.endsWith("/filings")) return await filings()
    if (path.endsWith("/table")) return await table(url)
    if (path.endsWith("/figi")) return await figi(url)
    if (path.endsWith("/issuer")) return await issuer(url)
    if (path.endsWith("/quote")) return await quote(url)
    if (path.endsWith("/reported") || path.endsWith("/recent-trades")) return await reported()
    if (path.endsWith("/comments")) return await comments()
    if (path.endsWith("/spy-history")) return await spyHistory()
    return json({ name: "Burry Tracker", routes: ["/filings", "/table?accession=&filed=&cover=1", "/figi?cusips=", "/issuer?ticker=", "/quote?symbol=", "/reported", "/comments", "/spy-history"] })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fetch failed."
    const st = err && err.status
    if (st === 429 || st === 403 || st === 503) {
      const label = st === 429 ? "EDGAR 429 rate limit" : st === 503 ? "EDGAR 503 unavailable" : "EDGAR 403"
      return json({ error: label + ": " + message, status: st, reported: false }, st === 403 ? 403 : 429)
    }
    return json({ error: message, reported: false }, 502)
  }
}

export default { fetch: handle }
