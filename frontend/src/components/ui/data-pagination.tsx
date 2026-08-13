"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

interface DataPaginationProps {
  page: number;
  totalPages: number;
  /** Row count across all pages — drives the "Showing 1–10 of 42" line. */
  total?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  className?: string;
}

type PageSlot = number | "ellipsis";

/**
 * First page, last page, the current page and its neighbours — everything else
 * collapses, so the control stays one row wide however many pages there are.
 */
const buildPageSlots = (page: number, totalPages: number): PageSlot[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const slots: PageSlot[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) slots.push("ellipsis");
  for (let current = start; current <= end; current += 1) slots.push(current);
  if (end < totalPages - 1) slots.push("ellipsis");

  slots.push(totalPages);
  return slots;
};

/**
 * Pagination for API-backed tables: it drives page state through a callback
 * rather than links, since the list is fetched client-side.
 */
export function DataPagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  disabled = false,
  className,
}: DataPaginationProps) {
  if (totalPages <= 1) return null;

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 1), totalPages);
    if (clamped !== page) onPageChange(clamped);
  };

  const rangeLabel =
    total !== undefined && pageSize !== undefined && total > 0
      ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`
      : `Page ${page} of ${totalPages}`;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 sm:flex-row",
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">{rangeLabel}</p>

      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Go to previous page"
              disabled={disabled || page <= 1}
              onClick={() => goTo(page - 1)}
            >
              <ChevronLeft />
            </Button>
          </PaginationItem>

          {buildPageSlots(page, totalPages).map((slot, index) =>
            slot === "ellipsis" ? (
              // Index is safe here: the slot list is regenerated wholesale.
              <PaginationItem key={`ellipsis-${index}`} className="hidden sm:block">
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              // Numbered pages are hidden on the narrowest screens, where the
              // range label plus prev/next is enough to navigate.
              <PaginationItem key={slot} className="hidden sm:block">
                <Button
                  variant={slot === page ? "outline" : "ghost"}
                  size="icon-sm"
                  aria-label={`Go to page ${slot}`}
                  aria-current={slot === page ? "page" : undefined}
                  disabled={disabled}
                  onClick={() => goTo(slot)}
                >
                  {slot}
                </Button>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Go to next page"
              disabled={disabled || page >= totalPages}
              onClick={() => goTo(page + 1)}
            >
              <ChevronRight />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
