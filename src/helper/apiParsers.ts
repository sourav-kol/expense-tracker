import { BudgetKind } from "@/src/types";

const BUDGET_KINDS: BudgetKind[] = ["cycle", "week"];
const PERIOD_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const firstValue = <T,>(value: T | T[] | undefined): T | undefined =>
    Array.isArray(value) ? value[0] : value;

export const toDate = (value: unknown): Date | null => {
    if (typeof value !== "string" || !value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const isBudgetKind = (value: unknown): value is BudgetKind =>
    typeof value === "string" && (BUDGET_KINDS as string[]).includes(value);

const isPeriodKey = (value: unknown): value is string => {
    if (typeof value !== "string" || !PERIOD_KEY_PATTERN.test(value)) {
        return false;
    }
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

type PeriodResult = { kind: BudgetKind, key: string } | { error: string };

export const parseBudgetPeriod = (kind: unknown, key: unknown): PeriodResult => {
    if (!isBudgetKind(kind)) {
        return { error: "Invalid kind: use 'cycle' or 'week'" };
    }
    if (!isPeriodKey(key)) {
        return { error: "Invalid key: use a real date as yyyy-mm-dd" };
    }
    return { kind, key };
};
