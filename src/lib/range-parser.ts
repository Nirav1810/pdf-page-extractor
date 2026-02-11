/**
 * Parse a range string like "1-3, 5, 10-12" into an array of page-number groups.
 *
 * Each comma-separated token becomes one group (one output PDF).
 *   "1-3, 5, 10-12"  →  [[1,2,3], [5], [10,11,12]]
 *
 * Pages are 1-indexed. Overlaps within a group are de-duplicated.
 * Invalid tokens and out-of-range pages throw descriptive errors.
 */

export class RangeParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RangeParseError";
  }
}

export function parseRanges(input: string, maxPage: number): number[][] {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new RangeParseError("Range input is empty.");
  }

  const tokens = trimmed.split(",").map((t) => t.trim()).filter(Boolean);

  if (tokens.length === 0) {
    throw new RangeParseError("No valid ranges found.");
  }

  const groups: number[][] = [];

  for (const token of tokens) {
    // Match "N" or "N-M"
    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    const singleMatch = token.match(/^(\d+)$/);

    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);

      if (start < 1 || end < 1) {
        throw new RangeParseError(`Page numbers must be ≥ 1. Got "${token}".`);
      }
      if (start > maxPage || end > maxPage) {
        throw new RangeParseError(
          `Page out of range in "${token}". Document has ${maxPage} page(s).`
        );
      }
      if (start > end) {
        throw new RangeParseError(
          `Invalid range "${token}": start (${start}) is greater than end (${end}).`
        );
      }

      const pages: number[] = [];
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      groups.push(pages);
    } else if (singleMatch) {
      const page = parseInt(singleMatch[1], 10);

      if (page < 1) {
        throw new RangeParseError(`Page numbers must be ≥ 1. Got "${token}".`);
      }
      if (page > maxPage) {
        throw new RangeParseError(
          `Page ${page} is out of range. Document has ${maxPage} page(s).`
        );
      }

      groups.push([page]);
    } else {
      throw new RangeParseError(
        `Invalid token "${token}". Use formats like "1", "3-5", or "1-3, 5, 10-12".`
      );
    }
  }

  // De-duplicate pages within each group while preserving order
  return groups.map((group) => [...new Set(group)]);
}

/**
 * Flatten all groups into a single sorted, de-duplicated array.
 * Useful for the "extract selected" feature.
 */
export function flattenRanges(input: string, maxPage: number): number[] {
  const groups = parseRanges(input, maxPage);
  const flat = new Set<number>();
  for (const group of groups) {
    for (const page of group) {
      flat.add(page);
    }
  }
  return [...flat].sort((a, b) => a - b);
}
