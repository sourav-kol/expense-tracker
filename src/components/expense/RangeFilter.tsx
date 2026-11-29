import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { formatDateRange } from "@/src/helper/dateTimeHelper";
import { EXPENSE_RANGE_PRESETS, findExpenseRangePreset } from "@/src/helper/periodHelper";
import DateRangeFilter, { DateRange } from "@/src/components/expense/DateRangeFilter";
import { CaptionSet } from "@/src/constants/captions";
import { useCaptions } from "@/src/hooks/useCaptions";
import { formatCaption } from "@/src/context/CaptionsContext";

type Props = {
    value: DateRange,
    onChange: (value: DateRange) => void,
    now: Date,
    datesAlwaysVisible?: boolean,
}

const day = (ymd: string) => new Date(`${ymd}T00:00:00`);
const dayAfter = (ymd: string) => { const d = day(ymd); d.setDate(d.getDate() + 1); return d; };
const shortDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const describeRange = ({ from, to }: DateRange, captions: CaptionSet) => {
    if (from && to) return formatDateRange(day(from), dayAfter(to));
    if (from) return formatCaption(captions.expenses.rangeFrom, { date: shortDay.format(day(from)) });
    if (to) return formatCaption(captions.expenses.rangeUntil, { date: shortDay.format(day(to)) });
    return captions.expenses.allDates;
};

export default function RangeFilter({ value, onChange, now, datesAlwaysVisible = false }: Props) {
    const { captions } = useCaptions();
    const [open, setOpen] = useState(false);
    const preset = findExpenseRangePreset(value, now);
    const hasValue = Boolean(value.from || value.to);

    const chips = (
        <div role="group" aria-label={captions.expenses.quickRangeAria} className="grid grid-cols-3 gap-2 sm:flex">
            {EXPENSE_RANGE_PRESETS.map(p => {
                const selected = preset?.id === p.id;
                return (
                    <button
                        key={p.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChange(p.range(now))}
                        className={cn(
                            "h-11 min-w-0 truncate rounded-full border px-2 text-sm font-semibold shadow-sm transition-colors sm:h-10 sm:shrink-0 sm:px-4",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                            selected
                                ? "border-transparent bg-crimson text-white"
                                : "border-gray-200 bg-white text-gray-700 hover:bg-accent"
                        )}
                    >
                        {p.selectLabel(captions)}
                    </button>
                );
            })}
        </div>
    );

    if (datesAlwaysVisible) {
        return (
            <div className="grid w-full min-w-0 grid-cols-1 gap-3">
                {chips}
                <div className="sm:max-w-md">
                    <DateRangeFilter value={value} onChange={onChange} />
                </div>
            </div>
        );
    }

    return (
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-3">
            {chips}

            <button
                type="button"
                aria-expanded={open}
                aria-controls="expense-range-dates"
                onClick={() => setOpen(o => !o)}
                className="flex h-11 w-full items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 text-left text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:h-10 sm:text-sm"
            >
                <Calendar className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
                <span className={cn("min-w-0 flex-1 truncate", hasValue ? "text-gray-900" : "text-gray-500")}>
                    {describeRange(value, captions)}
                </span>
                {hasValue && !preset && <span className="shrink-0 text-xs font-medium text-gray-500">{captions.expenses.customDates}</span>}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-gray-500 transition-transform", open && "rotate-180")} aria-hidden="true" />
                <span className="sr-only">{open ? captions.expenses.hideDatesAria : captions.expenses.showDatesAria}</span>
            </button>

            {open && (
                <div id="expense-range-dates" className="sm:col-span-2">
                    <DateRangeFilter value={value} onChange={onChange} />
                </div>
            )}
        </div>
    );
}
