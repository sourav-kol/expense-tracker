import { DashBoardFilter } from "@/src/types";

export const BILLING_CYCLE_DAY = 12;

export type PeriodPresetId = "billing" | "lastBilling" | "month" | "lastMonth" | "custom";

// Billing cycle runs from the 12th of one month to the 12th of the next.
// `offset` moves whole cycles: -1 is the previous cycle.
export const getBillingRange = (now: Date, offset = 0): DashBoardFilter => {
    const startMonth = (now.getDate() >= BILLING_CYCLE_DAY ? now.getMonth() : now.getMonth() - 1) + offset;
    return {
        startDate: new Date(now.getFullYear(), startMonth, BILLING_CYCLE_DAY),
        endDate: new Date(now.getFullYear(), startMonth + 1, BILLING_CYCLE_DAY)
    };
};

// Calendar month containing `now`; `offset` -1 is last month.
export const getMonthRange = (now: Date, offset = 0): DashBoardFilter => ({
    startDate: new Date(now.getFullYear(), now.getMonth() + offset, 1),
    endDate: new Date(now.getFullYear(), now.getMonth() + offset + 1, 1)
});

// Last three billing-aligned months, for the trend chart.
export const getTimeseriesRange = (now: Date): DashBoardFilter => ({
    startDate: new Date(now.getFullYear(), now.getMonth() - 3, BILLING_CYCLE_DAY),
    endDate: new Date(now.getFullYear(), now.getMonth(), BILLING_CYCLE_DAY)
});

// Picked calendar days ("yyyy-mm-dd", viewer's timezone) as whole days: `from` 00:00 up to the midnight after `to`.
export const getCustomRange = (from: string, to: string): DashBoardFilter => {
    const endDate = new Date(`${to}T00:00:00`);
    endDate.setDate(endDate.getDate() + 1);
    return { startDate: new Date(`${from}T00:00:00`), endDate };
};

// The window of the same length that ends where `range` starts.
export const getPreviousRange = (range: DashBoardFilter): DashBoardFilter => {
    const start = new Date(range.startDate).getTime();
    const length = new Date(range.endDate).getTime() - start;
    return { startDate: new Date(start - length), endDate: new Date(start) };
};

export type PeriodPreset = {
    id: Exclude<PeriodPresetId, "custom">,
    label: string,
    compareLabel: string,
    range: (now: Date) => DashBoardFilter,
    previous: (now: Date) => DashBoardFilter,
};

export const PERIOD_PRESETS: PeriodPreset[] = [
    { id: "billing", label: "Billing cycle", compareLabel: "last cycle", range: n => getBillingRange(n), previous: n => getBillingRange(n, -1) },
    { id: "lastBilling", label: "Last billing cycle", compareLabel: "the cycle before", range: n => getBillingRange(n, -1), previous: n => getBillingRange(n, -2) },
    { id: "month", label: "This month", compareLabel: "last month", range: n => getMonthRange(n), previous: n => getMonthRange(n, -1) },
    { id: "lastMonth", label: "Last month", compareLabel: "the month before", range: n => getMonthRange(n, -1), previous: n => getMonthRange(n, -2) },
];

export const DEFAULT_PERIOD: PeriodPresetId = "billing";

// ---- Expenses page quick ranges (calendar days as "yyyy-mm-dd", weeks run Sunday to Saturday) ----

// Local calendar day as "yyyy-mm-dd".
export const toYmd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

// Sunday that starts the week containing `d` (local time).
export const getWeekStart = (d: Date) => addDays(d, -d.getDay());

export type DayRange = { from: string, to: string };

export type ExpenseRangePresetId = "all" | "thisWeek" | "last4Weeks" | "thisMonth" | "lastMonth";

export type ExpenseRangePreset = {
    id: ExpenseRangePresetId,
    label: string,
    range: (now: Date) => DayRange,
    groupByWeek?: boolean,
};

export const EXPENSE_RANGE_PRESETS: ExpenseRangePreset[] = [
    { id: "all", label: "All", range: () => ({ from: "", to: "" }) },
    {
        id: "thisWeek", label: "This week",
        range: now => ({ from: toYmd(getWeekStart(now)), to: toYmd(addDays(getWeekStart(now), 6)) })
    },
    {
        id: "last4Weeks", label: "Last 4 weeks", groupByWeek: true,
        range: now => ({ from: toYmd(addDays(getWeekStart(now), -21)), to: toYmd(addDays(getWeekStart(now), 6)) })
    },
    {
        id: "thisMonth", label: "This month",
        range: now => ({ from: toYmd(new Date(now.getFullYear(), now.getMonth(), 1)), to: toYmd(new Date(now.getFullYear(), now.getMonth() + 1, 0)) })
    },
    {
        id: "lastMonth", label: "Last month",
        range: now => ({ from: toYmd(new Date(now.getFullYear(), now.getMonth() - 1, 1)), to: toYmd(new Date(now.getFullYear(), now.getMonth(), 0)) })
    },
];

// The preset whose dates exactly match `range`, if any (a hand-picked range matches none).
export const findExpenseRangePreset = (range: DayRange, now: Date) =>
    EXPENSE_RANGE_PRESETS.find(p => {
        const r = p.range(now);
        return r.from === range.from && r.to === range.to;
    });
