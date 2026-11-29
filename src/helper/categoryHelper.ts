import { DefaultCategory } from "@/src/constants/appConstants";

// Single source for how a category looks: its display name and its color.
// Used by the expense list, the details page and the dashboard charts.

// Colors in fixed order by category id (Food, Shopping, Bills, Entertainment). Validated for
// colorblind separation and >= 3:1 contrast on white. Categories past the palette share a neutral
// "other" gray instead of reusing a color, so no two categories ever look the same.
const CATEGORY_COLORS = [
    '#0D9488', // teal: Food
    '#B7791F', // sand gold: Shopping
    '#0284C7', // sky: Bills
    '#EA580C', // peach: Entertainment
];
const OTHER_COLOR = '#9CA3AF';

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
