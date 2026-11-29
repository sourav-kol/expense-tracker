import { CalendarCheck, CalendarDays, CalendarMinus, CalendarRange, History, LucideIcon, RefreshCcw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/Select";
import DateRangeFilter, { DateRange } from "@/src/components/expense/DateRangeFilter";
import { PERIOD_PRESETS, PeriodPresetId } from "@/src/helper/periodHelper";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    preset: PeriodPresetId,
    customRange: DateRange,
    onPresetChange: (preset: PeriodPresetId) => void,
    onCustomRangeChange: (range: DateRange) => void,
}

const PERIOD_ICONS: Record<PeriodPresetId, LucideIcon> = {
    today: CalendarCheck,
    billing: RefreshCcw,
    lastBilling: History,
    month: CalendarDays,
    lastMonth: CalendarMinus,
    custom: CalendarRange,
};

function PeriodOption({ id, label }: { id: PeriodPresetId, label: string }) {
    const Icon = PERIOD_ICONS[id];
    return (
        <span className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 shrink-0 text-crimson" aria-hidden="true" />
            {label}
        </span>
    );
}

export default function PeriodPicker({ preset, customRange, onPresetChange, onCustomRangeChange }: Props) {
    const { captions } = useCaptions();
    return (
        <div className="grid gap-2">
            <label htmlFor="dashboard-period" className="text-xs font-medium text-gray-700">{captions.dashboard.periodLabel}</label>
            <Select value={preset} onValueChange={(value) => onPresetChange(value as PeriodPresetId)}>
                <SelectTrigger id="dashboard-period" className="h-11 w-full bg-white text-base sm:h-9 sm:text-sm">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {PERIOD_PRESETS.map(p => (
                        <SelectItem key={p.id} value={p.id} className="py-2.5 sm:py-1.5">
                            <PeriodOption id={p.id} label={p.selectLabel(captions)} />
                        </SelectItem>
                    ))}
                    <SelectItem value="custom" className="py-2.5 sm:py-1.5">
                        <PeriodOption id="custom" label={captions.dashboard.presetCustom} />
                    </SelectItem>
                </SelectContent>
            </Select>
            {preset === "custom" && (
                <DateRangeFilter value={customRange} onChange={onCustomRangeChange} />
            )}
        </div>
    );
}
