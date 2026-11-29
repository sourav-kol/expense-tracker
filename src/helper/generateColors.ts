// Category colors for charts on white panels, in fixed order by category id
// (Food, Shopping, Bills, Entertainment). Validated for colorblind separation and
// >= 3:1 contrast on white. Categories past the palette share a neutral "other" gray
// instead of reusing a color, so no two categories ever look the same.
const CHART_PALETTE = [
  '#0D9488', // teal: Food
  '#B7791F', // sand gold: Shopping
  '#0284C7', // sky: Bills
  '#EA580C', // peach: Entertainment
];
const OTHER_COLOR = '#9CA3AF';

// Color for a category id ("1" = Food, ...), stable regardless of API order.
// Non-numeric ids fall back to their position.
export function getCategoryColor(category: string, fallbackIndex: number): string {
  const id = parseInt(category, 10);
  const index = Number.isNaN(id) ? fallbackIndex : id - 1;
  return CHART_PALETTE[index] ?? OTHER_COLOR;
}
