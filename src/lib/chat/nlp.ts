/**
 * Small, dependency-free text matching for the chat assistant:
 * normalises chat-style text, tolerates typos and scores how well a message fits a topic.
 */

/** Chat shorthand, common misspellings and a few Manglish words → plain English */
const replacements: Record<string, string> = {
  u: "you",
  ur: "your",
  r: "are",
  pls: "please",
  plz: "please",
  wat: "what",
  wht: "what",
  abt: "about",
  hw: "how",
  hlo: "hello",
  hii: "hi",
  hiii: "hi",
  helo: "hello",
  thx: "thanks",
  thnx: "thanks",
  tnx: "thanks",
  ty: "thanks",
  pric: "price",
  prise: "price",
  prices: "price",
  rates: "rate",
  cst: "cost",
  qoute: "quote",
  quotes: "quote",
  quatation: "quotation",
  adress: "address",
  addres: "address",
  locaton: "location",
  watsapp: "whatsapp",
  whatsap: "whatsapp",
  wa: "whatsapp",
  num: "number",
  mob: "mobile",
  ph: "phone",
  // Manglish
  vila: "price",
  evide: "where",
  evideya: "where",
  sthalam: "location",
  joli: "job",
  jolli: "job",
  veedu: "house",
  namaskaram: "hello",
  nanni: "thanks",
  undo: "available",
  ethra: "how much",
};

export const stopwords = new Set(
  "a an the is are am was be to of for in on at by with and or i me my we our you your it this that do does did can could would will should have has please what how which who where when any some about from want need get know tell give show".split(
    " ",
  ),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9@.+\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => replacements[w] ?? w)
    .join(" ");
}

export const tokenize = (normalized: string) =>
  normalized.split(" ").filter((w) => w.length > 1 && !stopwords.has(w));

/** Edit distance, capped early for speed */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** How closely a typed word matches a keyword: 1 exact/stem, 0.75 typo, 0 none */
export function wordMatch(word: string, keyword: string): number {
  if (word === keyword) return 1;
  // Simple stemming: tiles/tile, painting/paint, plumber/plumbing
  if (
    Math.min(word.length, keyword.length) >= 4 &&
    Math.abs(word.length - keyword.length) <= 3 &&
    (word.startsWith(keyword) || keyword.startsWith(word))
  )
    return 1;
  if (keyword.length < 5) return 0;
  const allowed = keyword.length >= 8 ? 2 : 1;
  return distance(word, keyword, allowed) <= allowed ? 0.75 : 0;
}

/**
 * Score a message against a topic's keywords.
 *  - each typed word counts once, with its best-matching keyword (so "apartment"
 *    doesn't score twice against "apartment" and "apartments")
 *  - every word can match exactly; only meaningful words get typo tolerance
 *  - keywords starting with "~" are weak hints (half weight), e.g. "~villa"
 *  - multi-word phrases count extra because they are more specific
 */
export function scoreKeywords(normalized: string, keywords: string[]): number {
  const words = normalized.split(" ").filter(Boolean);
  const singles = keywords.filter((k) => !k.includes(" "));
  let score = 0;
  for (const kw of keywords) {
    if (kw.includes(" ") && ` ${normalized} `.includes(` ${kw} `)) score += 3;
  }
  for (const w of words) {
    let best = 0;
    for (const raw of singles) {
      const weak = raw.startsWith("~");
      const kw = weak ? raw.slice(1) : raw;
      const m = w === kw ? 1 : stopwords.has(w) ? 0 : wordMatch(w, kw);
      best = Math.max(best, weak ? m / 2 : m);
      if (best === 1) break;
    }
    score += best * 2;
  }
  return score;
}

export const PHONE_RE = /(\+?\d[\d\s-]{8,16}\d)/;
export const EMAIL_RE = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
