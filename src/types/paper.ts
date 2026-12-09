export type PaperSectionCategory =
  | "abstract"
  | "introduction"
  | "related-work"
  | "system-model"
  | "methodology"
  | "experimental-setup"
  | "results"
  | "discussion"
  | "limitations"
  | "conclusion"
  | "future-work"
  | "references"
  | "appendix"
  | "other";

export interface ExtractedSection {
  id: string;
  title: string;
  category: PaperSectionCategory;
  pageNumber: number;
  lineIndex: number;
  confidence: "high" | "heuristic";
}

export interface ExtractedEquationCandidate {
  id: string;
  text: string;
  pageNumber: number;
  label: string | null;
}

export interface ExtractedFigureRef {
  id: string;
  label: string;
  context: string;
  pageNumber: number;
}

export interface ExtractedTableCandidate {
  id: string;
  label: string;
  preview: string;
  pageNumber: number;
}

export interface ExtractedPage {
  pageNumber: number;
  text: string;
  lines: string[];
  wordCount: number;
}

export interface PaperIntelligenceOverview {
  abstract: string | null;
  keywords: string[];
  objective: string | null;
  methodology: string | null;
  findings: string | null;
  limitations: string | null;
}

export interface PaperMetadata {
  title: string;
  authors: string[];
  subject: string | null;
  keywords: string[];
  creationDate: string | null;
  creator: string | null;
  producer: string | null;
  fileName: string;
  fileSize: number;
  pageCount: number;
  totalWords: number;
  hasExtractableText: boolean;
}

export interface ProcessedPaper {
  id: string;
  createdAt: string;
  updatedAt: string;
  savedToLibrary: boolean;
  metadata: PaperMetadata;
  pages: ExtractedPage[];
  sections: ExtractedSection[];
  equations: ExtractedEquationCandidate[];
  figures: ExtractedFigureRef[];
  tables: ExtractedTableCandidate[];
  overview: PaperIntelligenceOverview;
}

export interface PdfExtractionProgress {
  stage: "validating" | "loading" | "extracting" | "analyzing" | "complete";
  currentPage: number;
  totalPages: number;
  message: string;
}
