import DateInput from "@/src/components/ui/DateInput";
import { Button } from "@/src/components/ui/Button";

// Dates as "yyyy-mm-dd" strings from <input type="date">; empty string means no bound.
export type DateRange = {
    from: string,
    to: string,
}

type Props = {
    value: DateRange,
    onChange: (value: DateRange) => void,
}

export const isDateRangeInvalid = (range: DateRange) =>
    Boolean(range.from && range.to && range.from > range.to);

// Mobile first: full-width two-column grid with 44px tap targets; compact inline row from `sm`.
export default function DateRangeFilter({ value, onChange }: Props) {
    const hasValue = Boolean(value.from || value.to);
    const invalid = isDateRangeInvalid(value);

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-end">
                <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-gray-700">
                    From
                    <DateInput
                        id="expense-filter-from"
                        className="sm:w-[150px]"
                        placeholder="Start date"
                        value={value.from}
                        max={value.to || undefined}
                        invalid={invalid}
                        onChange={(from) => onChange({ ...value, from })}
                    />
                </label>
                <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-gray-700">
                    To
                    <DateInput
                        id="expense-filter-to"
                        className="sm:w-[150px]"
                        placeholder="End date"
                        value={value.to}
                        min={value.from || undefined}
                        invalid={invalid}
                        onChange={(to) => onChange({ ...value, to })}
                    />
                </label>
                {hasValue && (
                    <Button
                        variant="ghost"
                        className="col-span-2 h-9 justify-self-end px-3 sm:col-span-1"
                        onClick={() => onChange({ from: "", to: "" })}
                    >
                        Clear dates
                    </Button>
                )}
            </div>
            {invalid && (
                <p role="alert" className="text-xs text-red-600">The From date must be on or before the To date.</p>
            )}
        </div>
    );
}
