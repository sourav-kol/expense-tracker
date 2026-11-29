import { ReactNode, useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { DefaultCategory } from "@/src/constants/appConstants";
import { MAX_SEARCH_LENGTH } from "@/src/helper/expenseSearchHelper";
import { getCategoryName } from "@/src/helper/categoryHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { CategoryDot } from "@/src/components/expense/CategoryTag";

const SEARCH_DEBOUNCE_MS = 300;

type SearchFilterProps = {
    query: string,
    category: string,
    onQueryChange: (query: string) => void,
    onCategoryChange: (category: string) => void,
    dateFilter?: ReactNode,
}

export default function SearchFilter({ query, category, onQueryChange, onCategoryChange, dateFilter }: SearchFilterProps) {
    return (
        <div className="grid min-w-0 grid-cols-1 gap-3">
            <CategoryChips category={category} onCategoryChange={onCategoryChange} />
            {dateFilter}
            <SearchBox query={query} onQueryChange={onQueryChange} />
        </div>
    );
}

function SearchBox({ query, onQueryChange }: { query: string, onQueryChange: (query: string) => void }) {
    const [text, setText] = useState(query);

    useEffect(() => {
        if (query !== text.trim()) {
            setText(query);
        }
    }, [query]);

    useEffect(() => {
        const next = text.trim();
        if (next === query) {
            return;
        }
        const timer = setTimeout(() => onQueryChange(next), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [text]);

    const clear = () => {
        setText("");
        onQueryChange("");
    };

    return (
        <div className="relative min-w-0">
            <label htmlFor="expense-search" className="sr-only">Search expenses by title</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
                id="expense-search"
                type="search"
                value={text}
                maxLength={MAX_SEARCH_LENGTH}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape" && text) clear(); }}
                placeholder="Search by title"
                autoComplete="off"
                enterKeyHint="search"
                className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-11 text-base shadow-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:h-10 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
            />
            {text && (
                <button
                    type="button"
                    onClick={clear}
                    aria-label="Clear search"
                    className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-lg text-gray-500 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:w-10"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

function CategoryChips({ category, onCategoryChange }: { category: string, onCategoryChange: (category: string) => void }) {
    const chips = [{ key: "", label: "All categories" }, ...Object.keys(DefaultCategory).map(key => ({ key, label: getCategoryName(key) }))];

    return (
        <div
            role="group"
            aria-label="Filter by category"
            className="-mx-2 flex min-w-0 gap-2 overflow-x-auto px-2 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            {chips.map(chip => {
                const selected = category === chip.key;
                return (
                    <button
                        key={chip.key || "all"}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onCategoryChange(chip.key)}
                        className={cn(
                            "flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold shadow-sm transition-colors sm:h-10",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                            selected ? "border-transparent bg-crimson text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-accent"
                        )}
                    >
                        {chip.key && <CategoryDot category={chip.key} className={cn("h-3 w-3 rounded-[3px]", selected && "ring-1 ring-white/80")} />}
                        {chip.label}
                    </button>
                );
            })}
        </div>
    );
}

type FilterSummaryProps = {
    count: number,
    totalAmount: number,
    category: string,
    query: string,
    isLoading: boolean,
}

export function FilterSummary({ count, totalAmount, category, query, isLoading }: FilterSummaryProps) {
    const parts = [`${count} ${count === 1 ? "expense" : "expenses"}`];
    if (category) parts.push(getCategoryName(category));
    if (query) parts.push(`“${query}”`);

    return (
        <div className={cn("flex min-w-0 items-baseline justify-between gap-3 text-sm transition-opacity", isLoading && "opacity-60")} aria-live="polite">
            <span className="min-w-0 truncate text-gray-600">{parts.join(" · ")}</span>
            <span className="shrink-0 font-semibold tabular-nums text-gray-900">{formatCurrency(totalAmount)}</span>
        </div>
    );
}
