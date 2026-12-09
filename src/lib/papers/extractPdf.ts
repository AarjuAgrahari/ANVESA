import type {
  ExtractedPage,
  PaperMetadata,
  PdfExtractionProgress,
  ProcessedPaper,
} from "@/types/paper";
import { validatePdfFile } from "@/lib/papers/validation";
import { detectPaperSections } from "@/lib/papers/sectionDetector";
import {
  buildHeuristicOverview,
  extractEquationsFromPages,
  extractFigureRefsFromPages,
  extractTablesFromPages,
} from "@/lib/papers/structureExtractor";

interface PdfTextItemLike {
  str: string;
  transform: number[];
  hasEOL?: boolean;
}

function isTextItem(item: unknown): item is PdfTextItemLike {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    typeof (item as { str: unknown }).str === "string" &&
    "transform" in item &&
    Array.isArray((item as { transform: unknown }).transform)
  );
}

/**
 * Reconstructs readable lines from pdf.js text items by grouping spans
 * sharing a similar baseline Y coordinate and sorting left-to-right.
 */
function reconstructLinesFromItems(items: unknown[]): string[] {
  const spans: Array<{ x: number; y: number; text: string }> = [];

  for (const raw of items) {
    if (!isTextItem(raw)) continue;
    const text = raw.str;
    if (!text) continue;
    const x = raw.transform[4] ?? 0;
    const y = raw.transform[5] ?? 0;
    spans.push({ x, y, text });
  }

  if (spans.length === 0) return [];

  // Sort top-to-bottom (higher Y is higher on PDF page), then left-to-right
  spans.sort((a, b) => {
    if (Math.abs(b.y - a.y) > 3.2) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: string[] = [];
  let currentY = spans[0].y;
  let currentParts: string[] = [];

  for (const span of spans) {
    if (Math.abs(span.y - currentY) > 3.2) {
      const joined = currentParts.join(" ").replace(/\s+/g, " ").trim();
      if (joined) lines.push(joined);
      currentY = span.y;
      currentParts = [span.text];
    } else {
      currentParts.push(span.text);
    }
  }

  const tail = currentParts.join(" ").replace(/\s+/g, " ").trim();
  if (tail) lines.push(tail);

  return lines;
}

function parsePdfDate(raw?: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const match = raw.match(/D:(\d{4})(\d{2})?(\d{2})?/);
  if (!match) return raw.trim().slice(0, 32);
  const [, year, month, day] = match;
  if (month && day) return `${year}-${month}-${day}`;
  if (month) return `${year}-${month}`;
  return year;
}

function deriveTitleFromFileName(fileName: string): string {
  return fileName
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createPaperId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `paper-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function processPdfFile(
  file: File,
  onProgress?: (progress: PdfExtractionProgress) => void
): Promise<ProcessedPaper> {
  onProgress?.({
    stage: "validating",
    currentPage: 0,
    totalPages: 0,
    message: "Validating PDF signature and size...",
  });

  const validation = await validatePdfFile(file);
  if (!validation.valid) {
    throw new Error(validation.error ?? "Invalid PDF file.");
  }

  onProgress?.({
    stage: "loading",
    currentPage: 0,
    totalPages: 0,
    message: "Loading PDF in browser worker...",
  });

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  });
  let pdfDoc: Awaited<typeof loadingTask.promise>;

  try {
    pdfDoc = await loadingTask.promise;
  } catch (err: unknown) {
    const name = err instanceof Error ? err.name : "";
    const msg = err instanceof Error ? err.message : "";
    if (
      name === "PasswordException" ||
      msg.toLowerCase().includes("password")
    ) {
      throw new Error(
        "This PDF is encrypted or password-protected and cannot be read in the browser."
      );
    }
    if (
      name === "InvalidPDFException" ||
      msg.toLowerCase().includes("invalid pdf")
    ) {
      throw new Error(
        "This file appears to be a corrupted or malformed PDF document."
      );
    }
    throw new Error("Unable to parse this PDF document.");
  }

  try {
    const totalPages = pdfDoc.numPages;
    if (totalPages === 0) {
      throw new Error("This PDF document contains zero pages.");
    }

    // Extract optional document metadata
    let rawTitle: string | null = null;
    let authors: string[] = [];
    let subject: string | null = null;
    let metadataKeywords: string[] = [];
    let creationDate: string | null = null;
    let creator: string | null = null;
    let producer: string | null = null;

    try {
      const meta = await pdfDoc.getMetadata();
      const info = (meta?.info ?? {}) as Record<string, unknown>;
      if (typeof info.Title === "string" && info.Title.trim()) {
        rawTitle = info.Title.trim();
      }
      if (typeof info.Author === "string" && info.Author.trim()) {
        authors = info.Author.split(/[;,]/)
          .map((a) => a.trim())
          .filter(Boolean);
      }
      if (typeof info.Subject === "string" && info.Subject.trim()) {
        subject = info.Subject.trim();
      }
      if (typeof info.Keywords === "string" && info.Keywords.trim()) {
        metadataKeywords = info.Keywords.split(/[;,]/)
          .map((k) => k.trim())
          .filter(Boolean);
      }
      creationDate = parsePdfDate(info.CreationDate);
      if (typeof info.Creator === "string" && info.Creator.trim()) {
        creator = info.Creator.trim();
      }
      if (typeof info.Producer === "string" && info.Producer.trim()) {
        producer = info.Producer.trim();
      }
    } catch {
      // Missing or malformed metadata is non-fatal; fall back gracefully.
    }

    const pages: ExtractedPage[] = [];
    let totalWords = 0;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        stage: "extracting",
        currentPage: pageNum,
        totalPages,
        message: `Extracting text from page ${pageNum} of ${totalPages}...`,
      });

      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines = reconstructLinesFromItems(textContent.items);
      const text = lines.join("\n");
      const wordCount = text
        ? text.split(/\s+/).filter(Boolean).length
        : 0;
      totalWords += wordCount;

      pages.push({
        pageNumber: pageNum,
        text,
        lines,
        wordCount,
      });
    }

    onProgress?.({
      stage: "analyzing",
      currentPage: totalPages,
      totalPages,
      message: "Detecting sections, equations, figures, and tables...",
    });

    const sections = detectPaperSections(pages);
    const equations = extractEquationsFromPages(pages);
    const figures = extractFigureRefsFromPages(pages);
    const tables = extractTablesFromPages(pages);
    const overview = buildHeuristicOverview(pages, sections, metadataKeywords);

    const hasExtractableText = totalWords > 0;
    const nowIso = new Date().toISOString();

    const metadata: PaperMetadata = {
      title: rawTitle || deriveTitleFromFileName(file.name) || "Untitled PDF",
      authors,
      subject,
      keywords: overview.keywords.length > 0 ? overview.keywords : metadataKeywords,
      creationDate,
      creator,
      producer,
      fileName: file.name,
      fileSize: file.size,
      pageCount: totalPages,
      totalWords,
      hasExtractableText,
    };

    onProgress?.({
      stage: "complete",
      currentPage: totalPages,
      totalPages,
      message: "Extraction complete.",
    });

    return {
      id: createPaperId(),
      createdAt: nowIso,
      updatedAt: nowIso,
      savedToLibrary: true,
      metadata,
      pages,
      sections,
      equations,
      figures,
      tables,
      overview,
    };
  } finally {
    await loadingTask.destroy();
  }
}
