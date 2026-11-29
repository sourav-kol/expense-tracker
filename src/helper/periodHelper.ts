import { PeriodRange } from "@/src/types";
import { BILLING_CONFIG } from "@/src/helper/billingHelper";
import { CaptionSelector } from "@/src/constants/captions";
import { dayAfterYmd, parseYmd } from "@/src/helper/dateTimeHelper";

export const BILLING_CYCLE_DAY = BILLING_CONFIG.billingCycleDay;

export type PeriodPresetId = "today" | "billing" | "lastBilling" | "month" | "lastMonth" | "custom";

export const isCyclePreset = (id: PeriodPresetId) => id === "billing" || id === "lastBilling";

export const getPeriodKey = (range: PeriodRange) => toYmd(new Date(range.startDate));

export const getBillingRange = (now: Date, offset = 0): PeriodRange => {
    const startMonth = (now.getDate() >= BILLING_CYCLE_DAY ? now.getMonth() : now.getMonth() - 1) + offset;
    return {
        startDate: new Date(now.getFullYear(), startMonth, BILLING_CYCLE_DAY),
        endDate: new Date(now.getFullYear(), startMonth + 1, BILLING_CYCLE_DAY)
    };
};

export const getDayRange = (now: Date, offset = 0): PeriodRange => ({
    startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset),
    endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset + 1)
});

export const getLifetimeRange = (now: Date): PeriodRange => ({
    startDate: new Date(0),
    endDate: getDayRange(now).endDate
});

export const getMonthRange =(now: Date, offset = 0): PeriodRange => ({
    startDate: new Date(now.getFullYear(), now.getMonth() + offset, 1),
    endDate: new Date(now.getFullYear(), now.getMonth() + offset + 1, 1)
});

export const getTimeseriesRange = (now: Date): PeriodRange => ({
    startDate: new Date(now.getFullYear(), now.getMonth() - 3, BILLING_CYCLE_DAY),
    endDate: new Date(now.getFullYear(), now.getMonth(), BILLING_CYCLE_DAY)
});

export const getCustomRange = (from: string, to: string): PeriodRange => ({
    startDate: parseYmd(from),
    endDate: dayAfterYmd(to),
});

export const getPreviousRange = (range: PeriodRange): PeriodRange => {
    const start = new Date(range.startDate).getTime();
    const length = new Date(range.endDate).getTime() - start;
    return { startDate: new Date(start - length), endDate: new Date(start) };
};

export type PeriodPreset = {
    id: Exclude<PeriodPresetId, "custom">,
    selectLabel: CaptionSelector,
    selectCompareLabel: CaptionSelector,
    range: (now: Date) => PeriodRange,
    previous: (now: Date) => PeriodRange,
};

export const PERIOD_PRESETS: PeriodPreset[] = [
    { id: "today", selectLabel: c => c.dashboard.presetToday, selectCompareLabel: c => c.dashboard.compareYesterday, range: n => getDayRange(n), previous: n => getDayRange(n, -1) },
    { id: "billing", selectLabel: c => c.dashboard.presetBilling, selectCompareLabel: c => c.dashboard.compareLastCycle, range: n => getBillingRange(n), previous: n => getBillingRange(n, -1) },
    { id: "lastBilling", selectLabel: c => c.dashboard.presetLastBilling, selectCompareLabel: c => c.dashboard.compareCycleBefore, range: n => getBillingRange(n, -1), previous: n => getBillingRange(n, -2) },
    { id: "month", selectLabel: c => c.dashboard.presetThisMonth, selectCompareLabel: c => c.dashboard.compareLastMonth, range: n => getMonthRange(n), previous: n => getMonthRange(n, -1) },
    { id: "lastMonth", selectLabel: c => c.dashboard.presetLastMonth, selectCompareLabel: c => c.dashboard.compareMonthBefore, range: n => getMonthRange(n, -1), previous: n => getMonthRange(n, -2) },
];

export const DEFAULT_PERIOD: PeriodPresetId = "billing";

export const toYmd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

export const getWeekStart = (d: Date) => addDays(d, -d.getDay());

export type DayRange = { from: string, to: string };

export const isDayRangeInvalid = (range: DayRange) =>
    Boolean(range.from && range.to && range.from > range.to);

export type ExpenseRangePresetId = "all" | "thisWeek" | "last4Weeks";

export type ExpenseRangePreset = {
    id: ExpenseRangePresetId,
    selectLabel: CaptionSelector,
    range: (now: Date) => DayRange,
    groupByWeek?: boolean,
};

export const EXPENSE_RANGE_PRESETS: ExpenseRangePreset[] = [
    { id: "all", selectLabel: c => c.expenses.rangeAll, range: () => ({ from: "", to: "" }) },
    {
        id: "thisWeek", selectLabel: c => c.expenses.thisWeek,
        range: now => ({ from: toYmd(getWeekStart(now)), to: toYmd(addDays(getWeekStart(now), 6)) })
    },
    {
        id: "last4Weeks", selectLabel: c => c.expenses.rangeLast4Weeks, groupByWeek: true,
        range: now => ({ from: toYmd(addDays(getWeekStart(now), -21)), to: toYmd(addDays(getWeekStart(now), 6)) })
    },
];

export const findExpenseRangePreset = (range: DayRange, now: Date) =>
    EXPENSE_RANGE_PRESETS.find(p => {
        const r = p.range(now);
        return r.from === range.from && r.to === range.to;
    });
