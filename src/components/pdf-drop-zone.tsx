"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, FileText } from "lucide-react";

interface PdfDropZoneProps {
    onFileSelect: (file: File) => void;
    isLoading: boolean;
}

export function PdfDropZone({ onFileSelect, isLoading }: PdfDropZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);

            const file = e.dataTransfer.files?.[0];
            if (file && file.type === "application/pdf") {
                onFileSelect(file);
            }
        },
        [onFileSelect]
    );

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                onFileSelect(file);
            }
        },
        [onFileSelect]
    );

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={(e) => e.key === "Enter" && handleClick()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
        relative group cursor-pointer
        rounded-2xl border-2 border-dashed
        transition-all duration-300 ease-out
        flex flex-col items-center justify-center gap-4
        px-8 py-16
        ${isDragging
                    ? "border-primary bg-primary/5 scale-[1.01] shadow-glow"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }
        ${isLoading ? "pointer-events-none opacity-60" : ""}
      `}
        >
            {/* Animated background gradient */}
            <div
                className={`
        absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500
        bg-gradient-to-br from-primary/5 via-transparent to-accent/5
        ${isDragging ? "opacity-100" : "group-hover:opacity-60"}
      `}
            />

            <div className="relative z-10 flex flex-col items-center gap-3">
                <div
                    className={`
          p-4 rounded-2xl transition-all duration-300
          ${isDragging
                            ? "bg-primary/15 text-primary scale-110"
                            : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                        }
        `}
                >
                    {isDragging ? (
                        <FileText className="w-10 h-10" />
                    ) : (
                        <Upload className="w-10 h-10" />
                    )}
                </div>

                <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">
                        {isDragging ? "Drop your PDF here" : "Drop a PDF or click to browse"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Supports any PDF file — processed 100% in your browser
                    </p>
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload PDF file"
            />
        </div>
    );
}
