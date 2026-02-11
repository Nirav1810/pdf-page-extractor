"use client";

import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import type { PageInfo } from "@/hooks/use-pdf-processor";

interface PageThumbnailProps {
    page: PageInfo;
    isSelected: boolean;
    onToggle: (pageNumber: number) => void;
}

export function PageThumbnail({
    page,
    isSelected,
    onToggle,
}: PageThumbnailProps) {
    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onToggle(page.pageNumber)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggle(page.pageNumber);
                }
            }}
            className={`
        group relative rounded-xl overflow-hidden cursor-pointer
        transition-all duration-200 ease-out
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
        ${isSelected
                    ? "ring-2 ring-primary shadow-glow scale-[1.02]"
                    : "shadow-theme-sm hover:shadow-theme-md hover:scale-[1.01]"
                }
      `}
        >
            {/* Thumbnail image */}
            <div className="relative bg-white">
                <Image
                    src={page.thumbnailUrl}
                    alt={`Page ${page.pageNumber}`}
                    width={page.width}
                    height={page.height}
                    className="w-full h-auto block"
                    unoptimized
                />

                {/* Selected overlay */}
                <div
                    className={`
            absolute inset-0 transition-all duration-200
            ${isSelected
                            ? "bg-primary/10"
                            : "bg-transparent group-hover:bg-foreground/5"
                        }
          `}
                />
            </div>

            {/* Checkbox + page number bar */}
            <div className="flex items-center gap-2 px-3 py-2 bg-card border-t border-border">
                <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onToggle(page.pageNumber)}
                    onClick={(e) => e.stopPropagation()}
                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    aria-label={`Select page ${page.pageNumber}`}
                />
                <span className="text-xs font-medium text-muted-foreground font-mono">
                    Page {page.pageNumber}
                </span>
            </div>
        </div>
    );
}
