"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PaperUploadModal } from "@/components/research/PaperUploadModal";
import { SAMPLE_SEARCH_PROMPTS } from "@/data/sampleResearch";
import { useGuestSession } from "@/lib/guest-session";
import { motionTokens } from "@/styles/tokens";

interface SelectedPdfInfo {
  name: string;
  size: number;
  lastModified: number;
}

export function HeroSection() {
  const router = useRouter();
  const { recordSearchQuery } = useGuestSession();
  const [query, setQuery] = useState("");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState<SelectedPdfInfo | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      recordSearchQuery(trimmed);
      router.push(`/discover?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/discover");
  }

  function handleExploreClick() {
    const trimmed = query.trim();
    if (trimmed) {
      recordSearchQuery(trimmed);
      router.push(`/discover?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/discover");
  }

  function handleUploadButtonClick() {
    setFileError(null);
    fileInputRef.current?.click();
  }

  function handlePdfSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setFileError("Only PDF manuscripts (.pdf) are supported for paper upload.");
      return;
    }

    setFileError(null);
    setSelectedPdf({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    });
    setUploadModalOpen(true);
    event.target.value = "";
  }

  return (
    <section className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: motionTokens.durations.slow,
          ease: motionTokens.easeOutExpo,
        }}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="mb-6 flex justify-center">
          <Badge tone="turquoise" className="px-3 py-1 text-xs">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Explore Beyond What You Know
          </Badge>
        </div>

        <h1 className="font-display text-4xl font-bold tracking-tight text-[#F3F5FA] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
          Every discovery begins with a question.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#A5B1C5] sm:text-lg">
          ANVESA brings together academic literature, structured conceptual
          learning, interactive scientific models, and your personal research
          library in one calm, guest-first workspace.
        </p>

        {/* Universal Search Box */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Universal scientific search"
          className="mt-9"
        >
          <div className="group flex flex-col gap-2 rounded-2xl border border-[#28364D] bg-[#111A2E]/95 p-2 shadow-[0_20px_50px_-24px_rgba(4,8,20,0.9)] transition-colors focus-within:border-[#55D6BE]/70 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 px-3 py-1.5">
              <Search
                className="h-5 w-5 shrink-0 text-[#55D6BE]"
                aria-hidden="true"
              />
              <label htmlFor="anvesa-universal-search" className="sr-only">
                Explore a concept, research question, paper or equation
              </label>
              <input
                id="anvesa-universal-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Explore a concept, research question, paper or equation..."
                className="w-full bg-transparent text-sm text-[#F3F5FA] placeholder:text-[#7B89A3] focus:outline-none sm:text-base"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              Search
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </form>

        {/* Quick Sample Prompts */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-[#7B89A3]">Try sample query:</span>
          {SAMPLE_SEARCH_PROMPTS.slice(0, 3).map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setQuery(prompt)}
              className="rounded-full border border-[#28364D] bg-[#111A2E]/80 px-3 py-1 text-xs text-[#A5B1C5] transition-colors hover:border-[#55D6BE]/50 hover:text-[#F3F5FA] cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Two Primary Actions */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            variant="primary"
            size="lg"
            onClick={handleExploreClick}
            className="w-full sm:w-auto"
          >
            Explore Research
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={handleUploadButtonClick}
            className="w-full sm:w-auto"
          >
            <Upload className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            Upload a Paper
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handlePdfSelected}
            className="sr-only"
            aria-label="Upload a PDF research paper"
          />
        </div>

        {fileError ? (
          <p role="alert" className="mt-3 text-xs font-medium text-[#E8C98A]">
            {fileError}
          </p>
        ) : null}
      </motion.div>

      <PaperUploadModal
        open={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setSelectedPdf(null);
        }}
        initialFile={selectedPdf}
      />
    </section>
  );
}
