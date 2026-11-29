import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { formatDateRange } from "@/src/helper/dateTimeHelper";
import { EXPENSE_RANGE_PRESETS, findExpenseRangePreset } from "@/src/helper/periodHelper";
import DateRangeFilter, { DateRange } from "@/src/components/expense/DateRangeFilter";

type Props = {
    value: DateRange,
    onChange: (value: DateRange) => void,
    now: Date,
}

const day = (ymd: string) => new Date(`${ymd}T00:00:00`);
const dayAfter = (ymd: string) => { const d = day(ymd); d.setDate(d.getDate() + 1); return d; };
const shortDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

// One-line summary of the active range for the range bar.
const describeRange = ({ from, to }: DateRange) => {
    if (from && to) return formatDateRange(day(from), dayAfter(to));
    if (from) return `From ${shortDay.format(day(from))}`;
    if (to) return `Until ${shortDay.format(day(to))}`;
    return "All dates";
};

// Mobile first: a scrollable row of quick-range chips, then a compact bar showing the active range.
// Tapping the bar reveals the From/To fields. Picking dates by hand unselects the chips ("Custom").
export default function RangeFilter({ value, onChange, now }: Props) {
    const [open, setOpen] = useState(false);
    const preset = findExpenseRangePreset(value, now);
    const hasValue = Boolean(value.from || value.to);

    return (
        <div className="grid w-full min-w-0 gap-2 sm:w-[420px]">
            <div
                role="group"
                aria-label="Quick range"
                className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            >
                {EXPENSE_RANGE_PRESETS.map(p => {
                    const selected = preset?.id === p.id;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange(p.range(now))}
                            className={cn(
                                "h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                                selected
                                    ? "border-transparent bg-crimson text-white"
                                    : "border-gray-200 bg-white text-gray-700 hover:bg-accent"
                            )}
                        >
                            {p.label}
                        </button>
                    );
                })}
            </div>

            <button
                type="button"
                aria-expanded={open}
                aria-controls="expense-range-dates"
                onClick={() => setOpen(o => !o)}
                className="flex h-11 w-full items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 text-left text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:h-9 sm:text-sm"
            >
                <Calendar className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
                <span className={cn("min-w-0 flex-1 truncate", hasValue ? "text-gray-900" : "text-gray-500")}>
                    {describeRange(value)}
                </span>
                {hasValue && !preset && <span className="shrink-0 text-xs font-medium text-gray-500">Custom</span>}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-gray-500 transition-transform", open && "rotate-180")} aria-hidden="true" />
                <span className="sr-only">{open ? "Hide date fields" : "Edit dates"}</span>
            </button>

            {open && (
                <div id="expense-range-dates">
                    <DateRangeFilter value={value} onChange={onChange} />
                </div>
            )}
        </div>
    );
}
