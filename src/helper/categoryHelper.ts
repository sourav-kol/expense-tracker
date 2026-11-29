import { DefaultCategory } from "@/src/constants/appConstants";

// Single source for how a category looks: its display name and its color.
// Used by the expense list, the details page and the dashboard charts.

// Colors in fixed order by category id (index = id - 1), matching DefaultCategory. Every color has
// >= 3:1 contrast on white. With 12 hues some pairs sit close for colorblind viewers, so a category's
// name is always shown next to its color. Unknown ids get the neutral "other" gray.
const CATEGORY_COLORS = [
    '#0D9488', // 1  teal: Food
    '#B7791F', // 2  sand gold: Shopping
    '#0284C7', // 3  sky: Bills
    '#EA580C', // 4  orange: Entertainment
    '#3F6212', // 5  olive green: Groceries
    '#7C3AED', // 6  violet: Transport
    '#881337', // 7  wine: Rent & Housing
    '#DB2777', // 8  pink: Health
    '#4338CA', // 9  indigo: Travel
    '#A21CAF', // 10 magenta: Personal Care
    '#B91C1C', // 11 red: Gifts & Donations
    '#878F9A', // 12 gray: Other
];
const OTHER_COLOR = '#878F9A';

// Color for a category id ("1" = Food, ...), stable regardless of API order.
// A non-numeric id falls back to `fallbackIndex` when given, otherwise to the "other" gray.
export function getCategoryColor(category: string | number, fallbackIndex = -1): string {
    const id = parseInt(String(category), 10);
    const index = Number.isNaN(id) ? fallbackIndex : id - 1;
    return CATEGORY_COLORS[index] ?? OTHER_COLOR;
}

// Display name for a category id; unknown ids are shown as-is.
export function getCategoryName(category: string | number): string {
    const key = String(category);
    return DefaultCategory[key] || key;
}
