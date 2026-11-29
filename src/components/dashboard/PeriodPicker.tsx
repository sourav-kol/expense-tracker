import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/Select";
import DateRangeFilter, { DateRange } from "@/src/components/expense/DateRangeFilter";
import { PERIOD_PRESETS, PeriodPresetId } from "@/src/helper/periodHelper";

type Props = {
    preset: PeriodPresetId,
    customRange: DateRange,
    onPresetChange: (preset: PeriodPresetId) => void,
    onCustomRangeChange: (range: DateRange) => void,
}

// Mobile first: full-width preset picker (44px tall); "Custom range" reveals From/To dates below it.
export default function PeriodPicker({ preset, customRange, onPresetChange, onCustomRangeChange }: Props) {
    return (
        <div className="grid gap-2">
            <label htmlFor="dashboard-period" className="text-xs font-medium text-gray-700">Period</label>
            <Select value={preset} onValueChange={(value) => onPresetChange(value as PeriodPresetId)}>
                <SelectTrigger id="dashboard-period" className="h-11 w-full bg-white text-base sm:h-9 sm:text-sm">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {PERIOD_PRESETS.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                    ))}
                    <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
            </Select>
            {preset === "custom" && (
                <DateRangeFilter value={customRange} onChange={onCustomRangeChange} />
            )}
        </div>
    );
}
