const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "does",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "there",
  "these",
  "this",
  "to",
  "was",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "will",
  "with",
]);

export function normalizeDoi(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "")
    .trim()
    .toLowerCase();
  if (!cleaned || !cleaned.startsWith("10.")) return null;
  return cleaned;
}

export function extractArxivId(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  // Modern format: 2401.12345 or 2401.12345v2 (from URL or bare ID)
  const modernMatch = trimmed.match(
    /(?:arxiv\.org\/(?:abs|pdf)\/|^arxiv:|^)(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?$/i
  );
  if (modernMatch) return modernMatch[1];

  // Legacy format: hep-th/9901001v1
  const legacyMatch = trimmed.match(
    /(?:arxiv\.org\/(?:abs|pdf)\/|^arxiv:|^)([a-z-]+(?:\.[a-z-]+)?\/\d{7})(?:v\d+)?(?:\.pdf)?$/i
  );
  if (legacyMatch) return legacyMatch[1].toLowerCase();

  return null;
}

export function normalizeTitleForDedup(title: string): string {
  return title
    .toLowerCase()
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

export function stripMarkup(text?: string | null): string | null {
  if (!text) return null;
  const stripped = decodeXmlEntities(
    text
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
  return stripped.length > 0 ? stripped : null;
}

export function reconstructOpenAlexAbstract(
  invertedIndex?: Record<string, number[]> | null
): string | null {
  if (!invertedIndex || typeof invertedIndex !== "object") return null;

  let maxIndex = -1;
  for (const positions of Object.values(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (pos > maxIndex) maxIndex = pos;
    }
  }

  if (maxIndex < 0) return null;
  const tokens = new Array<string>(maxIndex + 1);
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (pos >= 0 && pos <= maxIndex) {
        tokens[pos] = word;
      }
    }
  }

  const joined = tokens.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  return joined.length > 0 ? joined : null;
}

export function formatDateParts(dateParts?: number[][] | null): {
  date: string | null;
  year: number | null;
} {
  const parts = dateParts?.[0];
  if (!parts || parts.length === 0 || typeof parts[0] !== "number") {
    return { date: null, year: null };
  }
  const [year, month, day] = parts;
  if (typeof month === "number" && typeof day === "number") {
    return {
      date: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      year,
    };
  }
  if (typeof month === "number") {
    return {
      date: `${year}-${String(month).padStart(2, "0")}`,
      year,
    };
  }
  return { date: String(year), year };
}

/**
 * Turns natural-language questions or multi-word topics into clean arXiv query clauses.
 */
export function buildArxivQueryExpression(rawQuery: string): string {
  const cleaned = rawQuery
    .replace(/[?"'()[\]{}:;!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const allTokens = cleaned.split(" ").filter((t) => t.length > 1);
  const substantive = allTokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()));
  const chosen = (substantive.length > 0 ? substantive : allTokens).slice(0, 6);

  if (chosen.length === 0) {
    return `all:${cleaned}`;
  }
  if (chosen.length === 1) {
    return `all:${chosen[0]}`;
  }

  return chosen.map((term) => `all:${term}`).join(" AND ");
}
