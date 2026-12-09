export type FeatureStatus = "implemented" | "partial" | "planned";

export type ResearchDiscipline =
  | "Astrophysics"
  | "Quantum Information"
  | "Computational Biology"
  | "Condensed Matter"
  | "Applied Mathematics"
  | "Climate Systems";

export type AcademicSource = "openalex" | "arxiv" | "crossref";

export type PublicationKind =
  | "peer-reviewed"
  | "preprint"
  | "proceedings"
  | "book"
  | "unknown";

export type SearchSortOption = "relevance" | "newest" | "citations";

export interface OpenAccessInfo {
  isOpenAccess: boolean | null;
  status: string | null;
  pdfUrl: string | null;
  landingUrl: string | null;
}

export interface AcademicPublication {
  id: string;
  title: string;
  authors: string[];
  abstract: string | null;
  publicationDate: string | null;
  publicationYear: number | null;
  venue: string | null;
  doi: string | null;
  arxivId: string | null;
  url: string | null;
  sources: AcademicSource[];
  primarySource: AcademicSource;
  publicationKind: PublicationKind;
  publicationKindLabel: string;
  openAccess: OpenAccessInfo;
  citedByCount: number | null;
  relevanceScore: number;
  isSampleData: false;
}

export interface SourceQueryStatus {
  source: AcademicSource;
  label: string;
  ok: boolean;
  count: number;
  totalAvailable: number | null;
  rateLimited: boolean;
  error?: string;
}

export interface AcademicSearchResponse {
  query: string;
  page: number;
  pageSize: number;
  hasMore: boolean;
  results: AcademicPublication[];
  sourceStatuses: SourceQueryStatus[];
  deduplicatedCount: number;
  cached: boolean;
}

export interface SamplePaper {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  discipline: ResearchDiscipline;
  abstractExcerpt: string;
  keyEquation?: string;
  tags: string[];
  readingMinutes: number;
  sampleReferenceCode: string;
  isSampleData: true;
}

export interface ExplorationThread {
  id: string;
  title: string;
  question: string;
  discipline: ResearchDiscipline;
  conceptCount: number;
  lastStepLabel: string;
  href: string;
  accent: "turquoise" | "lavender" | "highlight";
  isSampleData: true;
}

export interface FeaturedDiscovery {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  summary: string;
  discipline: ResearchDiscipline;
  equationPreview: string;
  equationCaption: string;
  keyInsights: string[];
  href: string;
  isSampleData: true;
}

export interface LabModule {
  id: string;
  title: string;
  discipline: ResearchDiscipline;
  description: string;
  status: FeatureStatus;
  interactiveNote: string;
}

export interface ResearchProjectTemplate {
  id: string;
  title: string;
  focusQuestion: string;
  discipline: ResearchDiscipline;
  paperCount: number;
  statusLabel: string;
  isSampleData: true;
}

export interface AuthCapabilities {
  mode: "guest";
  isAuthenticated: boolean;
  optionalSignInReady: boolean;
}
