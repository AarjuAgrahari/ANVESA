"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { FileText, Upload, Sparkles, CheckCircle2, RotateCcw } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button, buttonStyle } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatBytes } from "@/lib/utils";

interface SelectedPdfInfo {
  name: string;
  size: number;
  lastModified: number;
}

interface PaperUploadModalProps {
  open: boolean;
  onClose: () => void;
  initialFile?: SelectedPdfInfo | null;
}

export function PaperUploadModal({
  open,
  onClose,
  initialFile = null,
}: PaperUploadModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedPdfInfo | null>(
    initialFile
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeFile = selectedFile ?? initialFile;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setErrorMessage("Please choose a valid PDF document (.pdf).");
      return;
    }

    setErrorMessage(null);
    setSelectedFile({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    });
  }

  function handleReset() {
    setSelectedFile(null);
    setErrorMessage(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload a Research Paper"
      subtitle="Select a local PDF manuscript to inspect the upcoming ingestion workflow."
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

        {!activeFile ? (
          <div className="rounded-2xl border border-dashed border-[#384A69] bg-[#0B1020]/60 p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#28364D] bg-[#17243A] text-[#55D6BE]">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-medium text-[#F3F5FA]">
              Select a PDF file from your device
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A5B1C5]">
              Your file remains local in this browser session. Full PDF text,
              equation, and citation extraction is coming in the next phase.
            </p>
            <div className="mt-5">
              <Button
                variant="primary"
                size="md"
                onClick={() => inputRef.current?.click()}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Choose PDF File
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 rounded-xl border border-[#28364D] bg-[#17243A] p-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#55D6BE]/30 bg-[#55D6BE]/10 text-[#55D6BE]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F3F5FA]">
                    {activeFile.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A5B1C5]">
                    PDF Document · {formatBytes(activeFile.size)}
                  </p>
                </div>
              </div>
              <Badge tone="turquoise">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Selected
              </Badge>
            </div>

            <div className="rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/5 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F3F5FA]">
                  <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                  PDF Ingestion Pipeline — Coming Soon
                </span>
                <Badge tone="lavender">Planned Feature</Badge>
              </div>
              <p className="text-xs leading-relaxed text-[#A5B1C5]">
                No automated parsing or artificial summary was generated for this
                file. In Phase 2, ANVESA will extract structured sections,
                equations, and verifiable references using open-source document
                parsers directly inside your research workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button variant="subtle" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Choose Another PDF
              </Button>
              <Link
                href="/discover"
                onClick={onClose}
                className={buttonStyle({ variant: "primary", size: "sm" })}
              >
                Explore Live Discovery
              </Link>
            </div>
          </div>
        )}

        {errorMessage ? (
          <p role="alert" className="text-xs font-medium text-[#E8C98A]">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
