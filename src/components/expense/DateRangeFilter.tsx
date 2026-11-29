import DateInput from "@/src/components/ui/DateInput";
import { Button } from "@/src/components/ui/Button";
import { useCaptions } from "@/src/hooks/useCaptions";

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

export default function DateRangeFilter({ value, onChange }: Props) {
    const { captions } = useCaptions();
    const hasValue = Boolean(value.from || value.to);
    const invalid = isDateRangeInvalid(value);

    return (
        <div className="flex w-full flex-col gap-1">
            <div className="grid grid-cols-2 gap-2">
                <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-gray-700">
                    {captions.common.dateFromLabel}
                    <DateInput
                        id="expense-filter-from"
                        placeholder={captions.common.dateFromPlaceholder}
                        value={value.from}
                        max={value.to || undefined}
                        invalid={invalid}
                        onChange={(from) => onChange({ ...value, from })}
                    />
                </label>
                <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-gray-700">
                    {captions.common.dateToLabel}
                    <DateInput
                        id="expense-filter-to"
                        placeholder={captions.common.dateToPlaceholder}
                        value={value.to}
                        min={value.from || undefined}
                        invalid={invalid}
                        onChange={(to) => onChange({ ...value, to })}
                    />
                </label>
                {hasValue && (
                    <Button
                        variant="ghost"
                        className="col-span-2 h-9 justify-self-end px-3"
                        onClick={() => onChange({ from: "", to: "" })}
                    >
                        {captions.common.clearDates}
                    </Button>
                )}
            </div>
            {invalid && (
                <p role="alert" className="text-xs text-red-600">{captions.common.dateRangeError}</p>
            )}
        </div>
    );
}
