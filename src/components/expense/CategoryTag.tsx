import { cn } from "@/src/lib/utils";
import { getCategoryColor, getCategoryName } from "@/src/helper/categoryHelper";

type DotProps = {
    category: string | number,
    className?: string,
}

// The category's color swatch on its own (e.g. a chart legend). Decorative: pair it with the name.
export function CategoryDot({ category, className }: DotProps) {
    return (
        <span
            aria-hidden="true"
            className={cn("inline-block h-2 w-2 shrink-0 rounded-[2px]", className)}
            style={{ background: getCategoryColor(category) }}
        />
    );
}

type TagProps = {
    category: string | number,
    // "dot": swatch + name inline, for lists and tables. "chip": pill, for headers.
    variant?: "dot" | "chip",
    className?: string,
}

// Category name with its color, so the color is never the only cue.
export default function CategoryTag({ category, variant = "dot", className }: TagProps) {
    const name = getCategoryName(category);

    if (variant === "chip") {
        return (
            <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-gray-100 py-1 pl-2 pr-3 text-xs font-semibold text-gray-700", className)}>
                <CategoryDot category={category} />
                {name}
            </span>
        );
    }

    return (
        <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
            <CategoryDot category={category} />
            <span className="truncate">{name}</span>
        </span>
    );
}
