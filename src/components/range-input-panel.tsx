"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Scissors, AlertCircle } from "lucide-react";

interface RangeInputPanelProps {
    onSplit: (rangeString: string) => Promise<void>;
    totalPages: number;
    disabled: boolean;
}

export function RangeInputPanel({
    onSplit,
    totalPages,
    disabled,
}: RangeInputPanelProps) {
    const [rangeValue, setRangeValue] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSplitting, setIsSplitting] = useState(false);

    const handleSplit = async () => {
        if (!rangeValue.trim()) {
            setError("Please enter a page range.");
            return;
        }

        setError(null);
        setIsSplitting(true);

        try {
            await onSplit(rangeValue);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Split failed.");
        } finally {
            setIsSplitting(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Custom Split</h3>
            </div>

            <p className="text-xs text-muted-foreground">
                Enter page ranges separated by commas. Each range creates a separate
                file.
                {totalPages > 0 && (
                    <span className="ml-1 font-mono text-primary">
                        (1–{totalPages})
                    </span>
                )}
            </p>

            <div className="flex items-start gap-2">
                <div className="flex-1 space-y-1.5">
                    <Input
                        value={rangeValue}
                        onChange={(e) => {
                            setRangeValue(e.target.value);
                            if (error) setError(null);
                        }}
                        placeholder="e.g. 1-3, 5, 10-12"
                        className="font-mono text-sm"
                        disabled={disabled}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSplit();
                        }}
                    />
                    {error && (
                        <div className="flex items-center gap-1.5 text-destructive">
                            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                            <p className="text-xs">{error}</p>
                        </div>
                    )}
                </div>

                <Button
                    onClick={handleSplit}
                    disabled={disabled || isSplitting || !rangeValue.trim()}
                    size="default"
                    className="flex-shrink-0"
                >
                    {isSplitting ? (
                        <>
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                            Splitting…
                        </>
                    ) : (
                        <>
                            <Scissors className="w-4 h-4 mr-2" />
                            Split &amp; Download
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}
