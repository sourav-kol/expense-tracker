import { ReactNode, useState } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { DateRange } from "@/src/components/expense/DateRangeFilter";
import { describeRange } from "@/src/components/expense/RangeFilter";
import { findExpenseRangePreset } from "@/src/helper/periodHelper";
import { CaptionSet } from "@/src/constants/captions";
import { useCaptions } from "@/src/hooks/useCaptions";
import { formatCaption } from "@/src/context/CaptionsContext";

type Props = {
    dateRange: DateRange,
    query: string,
    category: string,
    now: Date,
    onClear: () => void,
    children: ReactNode,
}

const describeActiveRange = (range: DateRange, now: Date, captions: CaptionSet) => {
    if (!range.from && !range.to) {
        return null;
    }
    const preset = findExpenseRangePreset(range, now);
    const dates = describeRange(range, captions);
    return preset ? `${preset.selectLabel(captions)} · ${dates}` : dates;
};

export default function FilterPanel({ dateRange, query, category, now, onClear, children }: Props) {
    const { captions, categoryName } = useCaptions();
    const [open, setOpen] = useState(false);

    const parts = [
        describeActiveRange(dateRange, now, captions),
        category ? categoryName(category) : null,
        query ? formatCaption(captions.expenses.searchTerm, { query }) : null,
    ].filter((part): part is string => Boolean(part));
    const activeCount = parts.length;
    const summary = activeCount > 0 ? parts.join(" · ") : captions.expenses.filtersNoneActive;
    const Chevron = open ? ChevronUp : ChevronDown;

    return (
        <section className="rounded-xl bg-white shadow-sm">
            <button
                type="button"
                aria-expanded={open}
                aria-controls="expense-filter-panel"
                onClick={() => setOpen(current => !current)}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <SlidersHorizontal className="h-5 w-5 shrink-0 text-crimson" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">{captions.expenses.filtersLabel}</span>
                    <span className="block truncate text-xs text-gray-500">{summary}</span>
                </span>
                {activeCount > 0 && (
                    <span className="grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full bg-crimson px-1.5 text-xs font-semibold tabular-nums text-white">
                        <span aria-hidden="true">{activeCount}</span>
                        <span className="sr-only">{formatCaption(captions.expenses.activeFiltersAria, { count: activeCount })}</span>
                    </span>
                )}
                <Chevron className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
            </button>

            <div id="expense-filter-panel" className={cn(open ? "grid" : "hidden", "gap-4 border-t border-gray-100 px-3 pb-3 pt-4 sm:px-4")}>
                {children}
                {activeCount > 0 && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="-ml-2 -mt-1 min-h-[44px] justify-self-start rounded-md px-2 text-sm font-semibold text-crimson hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {captions.common.clearFilters}
                    </button>
                )}
            </div>
        </section>
    );
}
