import { CATEGORY_KEYS } from "@/src/constants/appConstants";

const OTHER_COLOR = '#878F9A';

const CATEGORY_COLORS: Record<string, string> = {
    "1": '#0D9488',
    "2": '#B7791F',
    "3": '#0284C7',
    "4": '#EA580C',
    "5": '#3F6212',
    "6": '#7C3AED',
    "7": '#881337',
    "8": '#DB2777',
    "9": '#4338CA',
    "10": '#A21CAF',
    "11": '#B91C1C',
    "12": OTHER_COLOR,
};

export const isCategoryKey = (value: unknown): value is string =>
    typeof value === "string" && CATEGORY_KEYS.includes(value);

export function getCategoryColor(category: string | number): string {
    return CATEGORY_COLORS[String(category)] ?? OTHER_COLOR;
}
