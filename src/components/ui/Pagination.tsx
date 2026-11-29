import { Button } from "@/src/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/Select";
import { cn } from "@/src/lib/utils";
import { useCaptions } from "@/src/hooks/useCaptions";
import { formatCaption } from "@/src/context/CaptionsContext";

type Props = {
    page: number,
    pageSize: number,
    total: number,
    pageSizeOptions: number[],
    onPageChange: (page: number) => void,
    onPageSizeChange: (pageSize: number) => void,
    className?: string,
}

type PageItem = number | "gap";

const getPageItems = (current: number, totalPages: number): PageItem[] => {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, current - 1, current, current + 1]);
    const sorted = Array.from(pages).filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b);

    const items: PageItem[] = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) {
            items.push("gap");
        }
        items.push(p);
    });
    return items;
};

export default function Pagination(props: Props) {
    const { page, pageSize, total, pageSizeOptions, onPageChange, onPageSizeChange, className } = props;
    const { captions } = useCaptions();

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const lastRow = Math.min(page * pageSize, total);

    return (
        <nav aria-label={captions.expenses.paginationAria} className={cn("flex flex-col gap-3 sm:flex-row-reverse sm:items-center sm:justify-between", className)}>
            <div className="flex items-center gap-2 sm:gap-1">
                <Button
                    variant="outline"
                    className="h-11 flex-1 sm:h-8 sm:flex-none sm:px-3 sm:text-xs"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                >
                    {captions.expenses.previousPage}
                </Button>

                <span className="shrink-0 px-2 text-sm text-gray-700 tabular-nums sm:hidden" aria-live="polite">
                    {formatCaption(captions.expenses.pageOf, { page, total: totalPages })}
                </span>

                {getPageItems(page, totalPages).map((item, i) =>
                    item === "gap" ? (
                        <span key={`gap-${i}`} className="hidden px-1 text-sm text-gray-500 sm:inline" aria-hidden="true">…</span>
                    ) : (
                        <Button
                            key={item}
                            variant={item === page ? "default" : "outline"}
                            size="sm"
                            className="hidden min-w-8 tabular-nums sm:inline-flex"
                            aria-label={formatCaption(captions.expenses.pageAria, { page: item })}
                            aria-current={item === page ? "page" : undefined}
                            onClick={() => onPageChange(item)}
                        >
                            {item}
                        </Button>
                    )
                )}

                <Button
                    variant="outline"
                    className="h-11 flex-1 sm:h-8 sm:flex-none sm:px-3 sm:text-xs"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                >
                    {captions.expenses.nextPage}
                </Button>
            </div>

            <div className="flex items-center justify-between gap-4 text-xs text-gray-700 sm:justify-start sm:text-sm">
                <span className="tabular-nums">
                    {total === 0 ? captions.expenses.paginationEmpty : formatCaption(captions.expenses.rowsRange, { first: firstRow, last: lastRow, total })}
                </span>
                <label className="flex items-center gap-2">
                    <span>{captions.expenses.rowsPerPageLabel}</span>
                    <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
                        <SelectTrigger className="h-9 w-[72px] bg-white sm:h-8" aria-label={captions.expenses.rowsPerPageLabel}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {pageSizeOptions.map(size => (
                                <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </label>
            </div>
        </nav>
    );
}
