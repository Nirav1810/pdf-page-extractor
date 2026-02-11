"use client";

import { useState, useCallback, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { parseRanges } from "@/lib/range-parser";

export interface PageInfo {
    pageNumber: number;
    thumbnailUrl: string;
    width: number;
    height: number;
}

interface PdfProcessorState {
    pages: PageInfo[];
    isLoading: boolean;
    loadingProgress: number;
    fileName: string;
    totalPages: number;
    error: string | null;
}

/**
 * Dynamically import pdfjs-dist (browser-only) and configure worker.
 */
async function getPdfjs() {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    return pdfjsLib;
}

export function usePdfProcessor() {
    const [state, setState] = useState<PdfProcessorState>({
        pages: [],
        isLoading: false,
        loadingProgress: 0,
        fileName: "",
        totalPages: 0,
        error: null,
    });

    const pdfBytesRef = useRef<ArrayBuffer | null>(null);

    const loadPdf = useCallback(async (file: File) => {
        setState((s) => ({
            ...s,
            isLoading: true,
            loadingProgress: 0,
            error: null,
            pages: [],
            fileName: file.name,
            totalPages: 0,
        }));

        try {
            const pdfjsLib = await getPdfjs();
            const arrayBuffer = await file.arrayBuffer();
            pdfBytesRef.current = arrayBuffer;

            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) })
                .promise;
            const totalPages = pdf.numPages;

            setState((s) => ({ ...s, totalPages }));

            const pages: PageInfo[] = [];
            const THUMB_WIDTH = 200;

            for (let i = 1; i <= totalPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 1 });
                const scale = THUMB_WIDTH / viewport.width;
                const scaledViewport = page.getViewport({ scale });

                const canvas = document.createElement("canvas");
                canvas.width = scaledViewport.width;
                canvas.height = scaledViewport.height;

                await page.render({ canvas, viewport: scaledViewport }).promise;

                pages.push({
                    pageNumber: i,
                    thumbnailUrl: canvas.toDataURL("image/webp", 0.8),
                    width: scaledViewport.width,
                    height: scaledViewport.height,
                });

                setState((s) => ({
                    ...s,
                    loadingProgress: Math.round((i / totalPages) * 100),
                }));
            }

            setState((s) => ({ ...s, pages, isLoading: false }));
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Failed to load PDF.";
            setState((s) => ({
                ...s,
                isLoading: false,
                error: message,
            }));
        }
    }, []);

    const extractPages = useCallback(
        async (selectedPages: number[]) => {
            if (!pdfBytesRef.current) throw new Error("No PDF loaded.");
            if (selectedPages.length === 0) throw new Error("No pages selected.");

            const srcDoc = await PDFDocument.load(pdfBytesRef.current);
            const destDoc = await PDFDocument.create();

            const indices = selectedPages
                .map((p) => p - 1)
                .sort((a, b) => a - b);
            const copiedPages = await destDoc.copyPages(srcDoc, indices);
            copiedPages.forEach((page) => destDoc.addPage(page));

            const pdfBytes = await destDoc.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], {
                type: "application/pdf",
            });

            const baseName = state.fileName.replace(/\.pdf$/i, "");
            saveAs(blob, `${baseName}_extracted.pdf`);
        },
        [state.fileName]
    );

    const splitByRanges = useCallback(
        async (rangeString: string) => {
            if (!pdfBytesRef.current) throw new Error("No PDF loaded.");

            const groups = parseRanges(rangeString, state.totalPages);

            if (groups.length === 1) {
                const srcDoc = await PDFDocument.load(pdfBytesRef.current);
                const destDoc = await PDFDocument.create();
                const indices = groups[0].map((p) => p - 1);
                const copiedPages = await destDoc.copyPages(srcDoc, indices);
                copiedPages.forEach((page) => destDoc.addPage(page));

                const pdfBytes = await destDoc.save();
                const blob = new Blob([pdfBytes.buffer as ArrayBuffer], {
                    type: "application/pdf",
                });
                const baseName = state.fileName.replace(/\.pdf$/i, "");
                saveAs(
                    blob,
                    `${baseName}_pages_${rangeString.replace(/\s/g, "")}.pdf`
                );
                return;
            }

            const zip = new JSZip();
            const baseName = state.fileName.replace(/\.pdf$/i, "");

            for (let i = 0; i < groups.length; i++) {
                const srcDoc = await PDFDocument.load(pdfBytesRef.current!);
                const destDoc = await PDFDocument.create();
                const indices = groups[i].map((p) => p - 1);
                const copiedPages = await destDoc.copyPages(srcDoc, indices);
                copiedPages.forEach((page) => destDoc.addPage(page));

                const pdfBytes = await destDoc.save();
                const label =
                    groups[i].length === 1
                        ? `page_${groups[i][0]}`
                        : `pages_${groups[i][0]}-${groups[i][groups[i].length - 1]}`;
                zip.file(`${baseName}_${label}.pdf`, pdfBytes);
            }

            const zipBlob = await zip.generateAsync({ type: "blob" });
            saveAs(zipBlob, `${baseName}_split.zip`);
        },
        [state.fileName, state.totalPages]
    );

    const reset = useCallback(() => {
        setState({
            pages: [],
            isLoading: false,
            loadingProgress: 0,
            fileName: "",
            totalPages: 0,
            error: null,
        });
        pdfBytesRef.current = null;
    }, []);

    return {
        ...state,
        loadPdf,
        extractPages,
        splitByRanges,
        reset,
    };
}
