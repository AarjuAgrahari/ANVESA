import type {
  ExtractedEquationCandidate,
  ExtractedFigureRef,
  ExtractedPage,
  ExtractedSection,
  ExtractedTableCandidate,
  PaperIntelligenceOverview,
} from "@/types/paper";

const MATH_SYMBOL_REGEX = /[=∑∫∂∇≤≥≈≠∈∀∃→λμσφψωαβγθΔΩ]/g;
const EQUATION_NUMBER_REGEX = /\(\s*(\d+(?:\.\d+)?)\s*\)$/;
const FIGURE_REF_REGEX = /\b(Fig(?:ure)?\.?\s*\d+[A-Za-z]?)\b/gi;
const TABLE_REF_REGEX = /\b(Table\s+(?:\d+|[IVXLCDM]+)[A-Za-z]?)\b/gi;

export function extractEquationsFromPages(
  pages: ExtractedPage[]
): ExtractedEquationCandidate[] {
  const candidates: ExtractedEquationCandidate[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    for (const rawLine of page.lines) {
      const line = rawLine.trim();
      if (line.length < 5 || line.length > 160) continue;

      const mathMatches = line.match(MATH_SYMBOL_REGEX) ?? [];
      const eqNumberMatch = line.match(EQUATION_NUMBER_REGEX);
      const hasEquals = line.includes("=");

      // Conservative heuristic: requires either an explicit trailing equation number
      // with math operators, or multiple mathematical symbols in a short formula-like line.
      const isLikelyEquation =
        (Boolean(eqNumberMatch) && (hasEquals || mathMatches.length >= 1)) ||
        (hasEquals && mathMatches.length >= 2 && line.split(/\s+/).length <= 18);

      if (!isLikelyEquation) continue;

      const key = `${page.pageNumber}:${line}`;
      if (seen.has(key)) continue;
      seen.add(key);

      candidates.push({
        id: `eq-${candidates.length + 1}`,
        text: line,
        pageNumber: page.pageNumber,
        label: eqNumberMatch ? `(${eqNumberMatch[1]})` : null,
      });

      if (candidates.length >= 40) return candidates;
    }
  }

  return candidates;
}

export function extractFigureRefsFromPages(
  pages: ExtractedPage[]
): ExtractedFigureRef[] {
  const figures: ExtractedFigureRef[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    for (const rawLine of page.lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const matches = line.match(FIGURE_REF_REGEX);
      if (!matches) continue;

      for (const match of matches) {
        const normalizedLabel = match.replace(/\s+/g, " ").trim();
        const key = `${page.pageNumber}:${normalizedLabel.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);

        figures.push({
          id: `fig-${figures.length + 1}`,
          label: normalizedLabel,
          context: line.slice(0, 180),
          pageNumber: page.pageNumber,
        });

        if (figures.length >= 40) return figures;
      }
    }
  }

  return figures;
}

export function extractTablesFromPages(
  pages: ExtractedPage[]
): ExtractedTableCandidate[] {
  const tables: ExtractedTableCandidate[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    for (const rawLine of page.lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const matches = line.match(TABLE_REF_REGEX);
      if (matches) {
        for (const match of matches) {
          const normalizedLabel = match.replace(/\s+/g, " ").trim();
          const key = `${page.pageNumber}:${normalizedLabel.toLowerCase()}`;
          if (seen.has(key)) continue;
          seen.add(key);

          tables.push({
            id: `tbl-${tables.length + 1}`,
            label: normalizedLabel,
            preview: line.slice(0, 180),
            pageNumber: page.pageNumber,
          });

          if (tables.length >= 40) return tables;
        }
      }
    }
  }

  return tables;
}

function collectSectionLines(
  pages: ExtractedPage[],
  sections: ExtractedSection[],
  targetCategories: string[],
  maxLines: number = 18
): string[] {
  const idx = sections.findIndex((s) => targetCategories.includes(s.category));
  if (idx === -1) return [];

  const startSection = sections[idx];
  const nextSection = sections[idx + 1];
  const collected: string[] = [];

  for (const page of pages) {
    if (page.pageNumber < startSection.pageNumber) continue;
    if (nextSection && page.pageNumber > nextSection.pageNumber) break;

    const startLine =
      page.pageNumber === startSection.pageNumber
        ? startSection.lineIndex + 1
        : 0;
    const endLine =
      nextSection && page.pageNumber === nextSection.pageNumber
        ? nextSection.lineIndex
        : page.lines.length;

    for (let i = startLine; i < endLine; i++) {
      const line = page.lines[i]?.trim();
      if (line) collected.push(line);
      if (collected.length >= maxLines) return collected;
    }
  }

  return collected;
}

function pickBestSentences(
  text: string,
  cuePatterns: RegExp[],
  maxChars: number = 360
): string | null {
  if (!text.trim()) return null;
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30);

  if (sentences.length === 0) return null;

  const matched = sentences.filter((s) =>
    cuePatterns.some((rx) => rx.test(s))
  );
  const chosen = (matched.length > 0 ? matched : sentences.slice(0, 2)).slice(
    0,
    2
  );
  const joined = chosen.join(" ").trim();
  if (!joined) return null;
  return joined.length > maxChars ? `${joined.slice(0, maxChars - 1)}…` : joined;
}

export function buildHeuristicOverview(
  pages: ExtractedPage[],
  sections: ExtractedSection[],
  metadataKeywords: string[]
): PaperIntelligenceOverview {
  const firstTwoPagesText = pages
    .slice(0, 2)
    .map((p) => p.text)
    .join("\n");

  // 1. Abstract extraction
  let abstract: string | null = null;
  const abstractLines = collectSectionLines(pages, sections, ["abstract"], 24);
  if (abstractLines.length > 0) {
    abstract = abstractLines.join(" ").slice(0, 1400);
  } else {
    const absMatch = firstTwoPagesText.match(
      /(?:^|\n)\s*abstract[:.\s—-]+([\s\S]{60,1200}?)(?=\n\s*(?:1\.?\s+introduction|keywords|index terms|introduction)\b)/i
    );
    if (absMatch) {
      abstract = absMatch[1].replace(/\s+/g, " ").trim();
    }
  }

  // 2. Keywords extraction
  const kwSet = new Set<string>(
    metadataKeywords.map((k) => k.trim()).filter(Boolean)
  );
  const kwLineMatch = firstTwoPagesText.match(
    /(?:keywords|index terms)\s*[:—-]\s*([^\n]{4,240})/i
  );
  if (kwLineMatch) {
    kwLineMatch[1]
      .split(/[;,•·]/)
      .map((k) => k.trim())
      .filter((k) => k.length >= 2 && k.length <= 45)
      .forEach((k) => kwSet.add(k));
  }

  // 3. Heuristic Objective, Methodology, Findings, Limitations
  const introText = collectSectionLines(
    pages,
    sections,
    ["introduction"],
    25
  ).join(" ");
  const methodText = collectSectionLines(
    pages,
    sections,
    ["methodology", "system-model", "experimental-setup"],
    25
  ).join(" ");
  const resultsText = collectSectionLines(
    pages,
    sections,
    ["results", "discussion", "conclusion"],
    25
  ).join(" ");
  const limitsText = collectSectionLines(
    pages,
    sections,
    ["limitations", "future-work", "discussion"],
    25
  ).join(" ");

  const objective = pickBestSentences(
    [abstract ?? "", introText].filter(Boolean).join(" "),
    [
      /\b(we propose|we present|this paper|this study|our objective|we investigate|we introduce|the goal of)\b/i,
    ]
  );

  const methodology = pickBestSentences(methodText, [
    /\b(method|approach|algorithm|architecture|model|we evaluate|we use|formulate|dataset|experiment)\b/i,
  ]);

  const findings = pickBestSentences(resultsText, [
    /\b(results show|we demonstrate|we find|outperforms|achieves|conclude|observe|significant)\b/i,
  ]);

  const limitations = pickBestSentences(
    limitsText || firstTwoPagesText,
    [
      /\b(limitation|drawback|future work|threat to validity|however,|remain open|scope of)\b/i,
    ]
  );

  // Only keep limitations if it actually matched a limitation cue
  const verifiedLimitations =
    limitations &&
    /\b(limitation|drawback|future work|threat|however|remain open|scope)\b/i.test(
      limitations
    )
      ? limitations
      : null;

  return {
    abstract,
    keywords: Array.from(kwSet).slice(0, 12),
    objective,
    methodology,
    findings,
    limitations: verifiedLimitations,
  };
}
