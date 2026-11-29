const CATEGORY_COLORS = [
    '#0D9488',
    '#B7791F',
    '#0284C7',
    '#EA580C',
    '#3F6212',
    '#7C3AED',
    '#881337',
    '#DB2777',
    '#4338CA',
    '#A21CAF',
    '#B91C1C',
    '#878F9A',
];
const OTHER_COLOR = '#878F9A';

export function getCategoryColor(category: string | number, fallbackIndex = -1): string {
    const id = parseInt(String(category), 10);
    const index = Number.isNaN(id) ? fallbackIndex : id - 1;
    return CATEGORY_COLORS[index] ?? OTHER_COLOR;
}
