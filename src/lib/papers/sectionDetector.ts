import type {
  ExtractedPage,
  ExtractedSection,
  PaperSectionCategory,
} from "@/types/paper";

interface HeadingRule {
  category: PaperSectionCategory;
  patterns: RegExp[];
}

const HEADING_RULES: HeadingRule[] = [
  {
    category: "abstract",
    patterns: [/^abstract$/i, /^summary$/i],
  },
  {
    category: "introduction",
    patterns: [/^introduction$/i, /^overview$/i, /^background\s+and\s+motivation$/i],
  },
  {
    category: "related-work",
    patterns: [
      /^related\s+work(s)?$/i,
      /^literature\s+review$/i,
      /^prior\s+work$/i,
      /^background(\s+&\s+|\s+and\s+)?related\s+work$/i,
    ],
  },
  {
    category: "system-model",
    patterns: [
      /^system\s+model$/i,
      /^problem\s+(formulation|statement|setup)$/i,
      /^theoretical\s+framework$/i,
      /^preliminaries$/i,
    ],
  },
  {
    category: "methodology",
    patterns: [
      /^method(ology|s)?$/i,
      /^proposed\s+(method|approach|framework|architecture|model|algorithm)$/i,
      /^materials\s+and\s+methods$/i,
      /^approach$/i,
    ],
  },
  {
    category: "experimental-setup",
    patterns: [
      /^experimental\s+(setup|design|details|evaluation)$/i,
      /^experiments?$/i,
      /^implementation(\s+details)?$/i,
      /^datasets?(\s+and\s+setup)?$/i,
    ],
  },
  {
    category: "results",
    patterns: [
      /^results?(\s+and\s+analysis)?$/i,
      /^findings$/i,
      /^empirical\s+results$/i,
      /^evaluation(\s+results)?$/i,
    ],
  },
  {
    category: "discussion",
    patterns: [
      /^discussion$/i,
      /^results?\s+and\s+discussion$/i,
      /^analysis$/i,
    ],
  },
  {
    category: "limitations",
    patterns: [
      /^limitations?$/i,
      /^threats\s+to\s+validity$/i,
    ],
  },
  {
    category: "conclusion",
    patterns: [
      /^conclusions?(\s+and\s+future\s+work)?$/i,
      /^concluding\s+remarks$/i,
    ],
  },
  {
    category: "future-work",
    patterns: [/^future\s+work(s|\s+and\s+directions)?$/i],
  },
  {
    category: "references",
    patterns: [/^references$/i, /^bibliography$/i, /^works\s+cited$/i],
  },
  {
    category: "appendix",
    patterns: [/^appendix(\s+[a-z0-9]+)?$/i, /^supplementary\s+material$/i],
  },
];

const NUMBER_PREFIX_REGEX =
  /^(?:(?:[IVXLCDM]+\.)|(?:\d+(?:\.\d+)*\.?)|(?:[A-Z]\.))\s+/;

function stripHeadingNumberPrefix(line: string): string {
  return line.replace(NUMBER_PREFIX_REGEX, "").trim();
}

function classifyHeading(cleanHeading: string): PaperSectionCategory | null {
  for (const rule of HEADING_RULES) {
    if (rule.patterns.some((rx) => rx.test(cleanHeading))) {
      return rule.category;
    }
  }
  return null;
}

function looksLikeStandaloneNumberedHeading(line: string): boolean {
  if (!NUMBER_PREFIX_REGEX.test(line)) return false;
  if (line.length < 5 || line.length > 72) return false;
  if (/[.;?!]$/.test(line)) return false;
  const words = line.split(/\s+/);
  if (words.length > 9) return false;
  return true;
}

export function detectPaperSections(pages: ExtractedPage[]): ExtractedSection[] {
  const sections: ExtractedSection[] = [];
  const seenKeys = new Set<string>();

  for (const page of pages) {
    page.lines.forEach((rawLine, lineIndex) => {
      const line = rawLine.trim();
      if (line.length < 4 || line.length > 85) return;

      // Ignore obvious sentence lines or table/figure captions
      if (/^(fig(\.|ure)?|table|algorithm)\s+\d+/i.test(line)) return;
      if (/[.?!]$/.test(line) && !NUMBER_PREFIX_REGEX.test(line)) return;

      const withoutPrefix = stripHeadingNumberPrefix(line).replace(/[:\s]+$/, "");
      if (withoutPrefix.length < 4) return;

      const knownCategory = classifyHeading(withoutPrefix);
      if (knownCategory) {
        const dedupKey = `${page.pageNumber}:${knownCategory}:${withoutPrefix.toLowerCase()}`;
        if (seenKeys.has(dedupKey)) return;
        seenKeys.add(dedupKey);
        sections.push({
          id: `sec-${sections.length + 1}`,
          title: line.replace(/[:\s]+$/, ""),
          category: knownCategory,
          pageNumber: page.pageNumber,
          lineIndex,
          confidence: "high",
        });
        return;
      }

      if (looksLikeStandaloneNumberedHeading(line)) {
        const dedupKey = `${page.pageNumber}:other:${withoutPrefix.toLowerCase()}`;
        if (seenKeys.has(dedupKey)) return;
        seenKeys.add(dedupKey);
        sections.push({
          id: `sec-${sections.length + 1}`,
          title: line.replace(/[:\s]+$/, ""),
          category: "other",
          pageNumber: page.pageNumber,
          lineIndex,
          confidence: "heuristic",
        });
      }
    });
  }

  return sections;
}
