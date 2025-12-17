/* ============================================================
   STOPWORDS (exclude useless / common words)
============================================================ */
const STOP = new Set([
  "a","an","the","and","or","but","if","then","else","for","to","of","in","on","with","by","at","as","is","are",
  "am","be","was","were","this","that","these","those","from","over","under","into","out","it","its","you","your",
  "we","our","they","their","i","me","my","own","entry","junior","mid","senior","responsibilities","optimize",
  "build","engineer","role","requirements","collaborate","team","actions"
]);

/* Words that should NEVER appear in keyword list */
const BANNED = new Set([
  "build","engineer","responsibilities","requirement","optimize","entry","own","collaborate","frontend","backend"
]);

/* ============================================================
   Extract multi-word phrases
============================================================ */
export function extractPhrases(jdText) {
  if (!jdText) return [];
  
  const words = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+.#\- ]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP.has(w));

  const phrases = [];
  for (let i = 0; i < words.length - 1; i++) {
    phrases.push(words[i] + " " + words[i+1]);
    if (i < words.length - 2) {
      phrases.push(words[i] + " " + words[i+1] + " " + words[i+2]);
    }
  }

  return phrases.filter(p => p.length > 4);
}

/* ============================================================
   Tokenizer
============================================================ */
export function tokenize(text) {
  if (!text) return [];
  
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#\- ]/g, " ")
    .split(/\s+/)
    .filter(t => t.length > 2 && !STOP.has(t) && !BANNED.has(t));
}

/* ============================================================
   Keyword Gap (Missing Skills)
============================================================ */
export function keywordGap(resume, jd) {
  const resumeTokens = new Set(tokenize(resume));
  const jdTokens = tokenize(jd);

  const misses = [];

  for (const t of jdTokens) {
    if (!resumeTokens.has(t) && !BANNED.has(t)) {
      misses.push(t);
    }
  }

  return Array.from(new Set(misses));
}

/* ============================================================
   Similarity Band
============================================================ */
export function simBand(value) {
  if (value == null) return { tone: "warn", label: "N/A" };
  if (value >= 0.75) return { tone: "good", label: "High" };
  if (value >= 0.55) return { tone: "warn", label: "Medium" };
  return { tone: "bad", label: "Low" };
}

/* ============================================================
   Keyword Highlighter
============================================================ */
export function highlightKeywords(text, jdText) {
  if (!text || !jdText) return text;

  const resumeTokens = tokenize(text);
  const resumeLower = text.toLowerCase();

  const singleWords = Array.from(new Set(tokenize(jdText)));
  const phrases = extractPhrases(jdText);

  const allKeywords = [...phrases, ...singleWords];

  let result = text;
  allKeywords.sort((a, b) => b.length - a.length);

  for (const kw of allKeywords) {
    const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const reg = new RegExp(`\\b${esc}\\b`, "gi");

    const exists =
      resumeLower.includes(kw.toLowerCase()) ||
      resumeTokens.includes(kw.toLowerCase());

    result = result.replace(reg, (m) =>
      exists
        ? `<mark class="match">${m}</mark>`
        : `<mark class="miss">${m}</mark>`
    );
  }

  return result;
}
