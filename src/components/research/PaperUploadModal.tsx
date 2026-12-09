"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  RotateCcw,
  Upload,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { processPdfFile } from "@/lib/papers/extractPdf";
import { saveProcessedPaper } from "@/lib/papers/storage";
import type { PdfExtractionProgress, ProcessedPaper } from "@/types/paper";
import { cn, formatBytes } from "@/lib/utils";

interface PaperUploadModalProps {
  open: boolean;
  onClose: () => void;
  onPaperSaved?: (paper: ProcessedPaper) => void;
}

export function PaperUploadModal({
  open,
  onClose,
  onPaperSaved,
}: PaperUploadModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<PdfExtractionProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [processedPaper, setProcessedPaper] = useState<ProcessedPaper | null>(
    null
  );

  function resetState() {
    setIsDragging(false);
    setProcessing(false);
    setProgress(null);
    setErrorMessage(null);
    setStorageWarning(null);
    setProcessedPaper(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleClose() {
    if (processing) return;
    resetState();
    onClose();
  }

  async function handleFile(file: File) {
    setErrorMessage(null);
    setStorageWarning(null);
    setProcessedPaper(null);
    setProcessing(true);

    try {
      const result = await processPdfFile(file, (p) => setProgress(p));

      try {
        await saveProcessedPaper(result);
      } catch {
        setStorageWarning(
          "Extracted successfully, but IndexedDB browser storage is unavailable or full. This paper may not persist after reload."
        );
      }

      setProcessedPaper(result);
      onPaperSaved?.(result);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while processing the PDF."
      );
      setProgress(null);
    } finally {
      setProcessing(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    void handleFile(file);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!processing) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (processing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  }

  function handleOpenWorkspace() {
    if (!processedPaper) return;
    const id = processedPaper.id;
    resetState();
    onClose();
    router.push(`/paper?id=${encodeURIComponent(id)}`);
  }

  const progressPercent =
    progress && progress.totalPages > 0
      ? Math.round((progress.currentPage / progress.totalPages) * 100)
      : progress?.stage === "complete"
        ? 100
        : 20;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="ANVESA Paper Intelligence"
      subtitle="Extract text, sections, equations, and references privately in your browser (max 20 MB)."
    >
      <div className="space-y-5">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Choose PDF research paper"
        />

        {!processing && !processedPaper ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
              isDragging
                ? "border-[#55D6BE] bg-[#55D6BE]/10"
                : "border-[#384A69] bg-[#0B1020]/60"
            )}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#28364D] bg-[#17243A] text-[#55D6BE]">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-medium text-[#F3F5FA]">
              Drag &amp; drop a PDF manuscript here
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A5B1C5]">
              Processed locally in your browser via PDF.js—nothing is uploaded
              to an external server. Maximum size: 20 MB.
            </p>
            <div className="mt-5 flex justify-center">
              <Button
                variant="primary"
                size="md"
                onClick={() => inputRef.current?.click()}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Browse PDF Files
              </Button>
            </div>
          </div>
        ) : null}

        {processing ? (
          <div className="space-y-4 rounded-2xl border border-[#28364D] bg-[#17243A]/80 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#F3F5FA]">
                <Loader2
                  className="h-4 w-4 animate-spin text-[#55D6BE]"
                  aria-hidden="true"
                />
                {progress?.message ?? "Processing PDF..."}
              </span>
              <span className="font-mono text-xs text-[#70BFFF]">
                {progressPercent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B1020]">
              <div
                className="h-full rounded-full bg-[#55D6BE] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        ) : null}

        {processedPaper ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-[#28364D] bg-[#17243A] p-4">
              <div className="min-w-0 space-y-1">
                <p className="truncate text-sm font-semibold text-[#F3F5FA]">
                  {processedPaper.metadata.title}
                </p>
                <p className="text-xs text-[#A5B1C5]">
                  {processedPaper.metadata.pageCount}{" "}
                  {processedPaper.metadata.pageCount === 1 ? "page" : "pages"} ·{" "}
                  {processedPaper.metadata.totalWords.toLocaleString()} words ·{" "}
                  {formatBytes(processedPaper.metadata.fileSize)}
                </p>
              </div>
              <Badge tone="turquoise">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Extracted
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-[#28364D] bg-[#0B1020]/70 p-2.5">
                <div className="font-display text-base font-semibold text-[#55D6BE]">
                  {processedPaper.sections.length}
                </div>
                <div className="text-[11px] text-[#A5B1C5]">Sections</div>
              </div>
              <div className="rounded-xl border border-[#28364D] bg-[#0B1020]/70 p-2.5">
                <div className="font-display text-base font-semibold text-[#70BFFF]">
                  {processedPaper.equations.length}
                </div>
                <div className="text-[11px] text-[#A5B1C5]">Eq. blocks</div>
              </div>
              <div className="rounded-xl border border-[#28364D] bg-[#0B1020]/70 p-2.5">
                <div className="font-display text-base font-semibold text-[#C4B5FD]">
                  {processedPaper.figures.length + processedPaper.tables.length}
                </div>
                <div className="text-[11px] text-[#A5B1C5]">
                  Fig/Table refs
                </div>
              </div>
            </div>

            {!processedPaper.metadata.hasExtractableText ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E8C98A]/40 bg-[#E8C98A]/10 p-3 text-xs text-[#E8C98A]">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  No embedded text layer was found. This may be a scanned
                  image-only PDF (OCR is not included in this browser release).
                </span>
              </div>
            ) : null}

            {storageWarning ? (
              <p className="text-xs text-[#E8C98A]">{storageWarning}</p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button variant="subtle" size="sm" onClick={resetState}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Choose Another PDF
              </Button>
              <Button variant="primary" size="md" onClick={handleOpenWorkspace}>
                Open Paper Workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#E8C98A]/40 bg-[#E8C98A]/10 p-3.5 text-xs leading-relaxed text-[#E8C98A]"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
