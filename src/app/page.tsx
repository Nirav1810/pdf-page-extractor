"use client";

import { useState, useMemo, useCallback } from "react";
import { usePdfProcessor } from "@/hooks/use-pdf-processor";
import { PdfDropZone } from "@/components/pdf-drop-zone";
import { PageThumbnail } from "@/components/page-thumbnail";
import { RangeInputPanel } from "@/components/range-input-panel";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  CheckSquare,
  XSquare,
  Download,
  FileText,
  RotateCcw,
  Sun,
  Moon,
  Shield,
  Zap,
  Lock,
} from "lucide-react";

export default function HomePage() {
  const {
    pages,
    isLoading,
    loadingProgress,
    fileName,
    totalPages,
    error,
    loadPdf,
    extractPages,
    splitByRanges,
    reset,
  } = usePdfProcessor();

  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [isDark, setIsDark] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  const toggleDarkMode = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }, []);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setSelectedPages(new Set());
      await loadPdf(file);
      toast.success("PDF loaded successfully!", {
        description: `${file.name} is ready for processing.`,
      });
    },
    [loadPdf]
  );

  const togglePage = useCallback((pageNumber: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageNumber)) {
        next.delete(pageNumber);
      } else {
        next.add(pageNumber);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedPages(new Set(pages.map((p) => p.pageNumber)));
  }, [pages]);

  const deselectAll = useCallback(() => {
    setSelectedPages(new Set());
  }, []);

  const handleExtract = useCallback(async () => {
    if (selectedPages.size === 0) {
      toast.error("No pages selected", {
        description: "Select at least one page to extract.",
      });
      return;
    }
    setIsExtracting(true);
    try {
      await extractPages([...selectedPages].sort((a, b) => a - b));
      toast.success("PDF extracted!", {
        description: `${selectedPages.size} page(s) saved.`,
      });
    } catch (err) {
      toast.error("Extraction failed", {
        description: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setIsExtracting(false);
    }
  }, [selectedPages, extractPages]);

  const handleSplit = useCallback(
    async (rangeString: string) => {
      try {
        await splitByRanges(rangeString);
        toast.success("Split complete!", {
          description: "Your files are downloading.",
        });
      } catch (err) {
        // Re-throw so the RangeInputPanel can show inline errors
        throw err;
      }
    },
    [splitByRanges]
  );

  const handleReset = useCallback(() => {
    reset();
    setSelectedPages(new Set());
  }, [reset]);

  const hasPdf = pages.length > 0;

  const selectedCount = selectedPages.size;

  const selectionSummary = useMemo(() => {
    if (selectedCount === 0) return "None selected";
    if (selectedCount === totalPages) return "All pages selected";
    return `${selectedCount} of ${totalPages} selected`;
  }, [selectedCount, totalPages]);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                PDF Page Extractor
              </h1>
              <p className="text-[11px] text-muted-foreground -mt-0.5 hidden sm:block">
                100% browser-side processing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasPdf && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="w-4 h-4 mr-1.5" />
                New File
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              className="rounded-xl"
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Error display ─────────────────────── */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* ── Drop Zone (when no PDF loaded) ────── */}
        {!hasPdf && !isLoading && (
          <div className="space-y-12">
            <div className="text-center space-y-4 pt-8">
              <div className="inline-flex p-4 rounded-3xl bg-primary/10 mb-2">
                <FileText className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Extract & Split PDF Pages
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto text-base">
                Select specific pages, extract them into a new document, or split
                your PDF by custom ranges — all processed privately in your
                browser.
              </p>
            </div>

            <PdfDropZone onFileSelect={handleFileSelect} isLoading={isLoading} />

            {/* Feature cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                {
                  icon: Lock,
                  title: "100% Private",
                  desc: "Files never leave your device.",
                },
                {
                  icon: Zap,
                  title: "Lightning Fast",
                  desc: "Web-worker powered rendering.",
                },
                {
                  icon: Shield,
                  title: "No Limits",
                  desc: "No file size or page caps.",
                },
              ].map(({ icon: Icon, title, desc }) => (
                <Card
                  key={title}
                  className="shadow-theme-sm hover:shadow-theme-md transition-shadow duration-200"
                >
                  <CardContent className="pt-6 text-center">
                    <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* ── Loading indicator ─────────────────── */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-muted" />
              <div
                className="absolute inset-0 w-20 h-20 rounded-full border-4 border-primary border-t-transparent animate-spin"
              />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">
                Rendering pages…
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {loadingProgress}% complete
              </p>
            </div>
            {/* Progress bar */}
            <div className="w-64 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* ── PDF Loaded UI ─────────────────────── */}
        {hasPdf && !isLoading && (
          <div className="space-y-6">
            {/* File info bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-card shadow-theme-sm border border-border">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground truncate max-w-xs sm:max-w-md">
                    {fileName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {totalPages} page{totalPages !== 1 ? "s" : ""} •{" "}
                    <span className="text-primary font-medium">
                      {selectionSummary}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={selectAll}>
                  <CheckSquare className="w-3.5 h-3.5 mr-1.5" />
                  Select All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={deselectAll}
                  disabled={selectedCount === 0}
                >
                  <XSquare className="w-3.5 h-3.5 mr-1.5" />
                  Deselect
                </Button>
                <Button
                  size="sm"
                  onClick={handleExtract}
                  disabled={selectedCount === 0 || isExtracting}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isExtracting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin mr-1.5" />
                      Extracting…
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Extract {selectedCount > 0 ? `(${selectedCount})` : ""}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Thumbnail grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {pages.map((page) => (
                <PageThumbnail
                  key={page.pageNumber}
                  page={page}
                  isSelected={selectedPages.has(page.pageNumber)}
                  onToggle={togglePage}
                />
              ))}
            </div>

            {/* Split panel */}
            <Card className="shadow-theme-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Custom Range Split</CardTitle>
                <CardDescription>
                  Split your document into multiple files by specifying page
                  ranges.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RangeInputPanel
                  onSplit={handleSplit}
                  totalPages={totalPages}
                  disabled={isLoading}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* ── Footer ────────────────────────────────── */}
      <footer className="border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>PDF Page Extractor — 100% client-side, zero data sent to servers.</p>
          <p className="font-mono">
            pdf-lib • pdfjs-dist • Next.js
          </p>
        </div>
      </footer>
    </div>
  );
}
