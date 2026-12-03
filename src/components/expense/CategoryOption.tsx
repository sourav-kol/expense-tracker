import { CategoryDot } from "@/src/components/expense/CategoryTag";
import { BudgetStatus } from "@/src/helper/budgetHelper";
import { formatCurrency, formatShortAmount } from "@/src/helper/stringHelper";
import { CaptionSet } from "@/src/constants/captions";
import { formatCaption } from "@/src/context/CaptionsContext";
import { useCaptions } from "@/src/hooks/useCaptions";
import { BUDGET_TONES } from "@/src/helper/budgetTones";

const PILL_TONES = {
    left: { background: "#DCFCE7", color: "#166534" },
    near: { background: BUDGET_TONES.near.pillBg, color: BUDGET_TONES.near.pillText },
    over: { background: "#FEE2E2", color: "#991B1B" },
};

const MINUS_SIGN = "−";
const NO_BUDGET_DASH = "—";

type Props = {
    category: string,
    status: BudgetStatus | undefined,
    hasBudget: boolean,
}

type BudgetBadge = { visible: string, spoken: string, tone: keyof typeof PILL_TONES | null };

const getBudgetBadge = (status: BudgetStatus | undefined, hasBudget: boolean, captions: CaptionSet): BudgetBadge | null => {
    if (status?.state === "over") {
        return {
            visible: MINUS_SIGN + formatShortAmount(status.overBy, "up"),
            spoken: formatCaption(captions.common.amountOver, { amount: formatCurrency(status.overBy) }),
            tone: "over",
        };
    }
    if (status) {
        return {
            visible: formatShortAmount(status.remaining, "down"),
            spoken: formatCaption(captions.common.amountLeft, { amount: formatCurrency(status.remaining) }),
            tone: status.state === "near" ? "near" : "left",
        };
    }
    if (hasBudget) {
        return { visible: NO_BUDGET_DASH, spoken: captions.common.noBudgetRow, tone: null };
    }
    return null;
};

export default function CategoryOption({ category, status, hasBudget }: Props) {
    const { captions, categoryName } = useCaptions();
    const badge = getBudgetBadge(status, hasBudget, captions);

    return (
        <span className="flex w-full min-w-0 items-center gap-2.5 text-left">
            <CategoryDot category={category} className="h-3 w-3 rounded-[3px]" />
            <span className="min-w-0 flex-1 truncate">{categoryName(category)}</span>
            {badge && (
                <>
                    <span className="sr-only">, {badge.spoken}</span>
                    {badge.tone ? (
                        <span
                            aria-hidden="true"
                            className="inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[13px] font-semibold tabular-nums"
                            style={PILL_TONES[badge.tone]}
                        >
                            {badge.visible}
                        </span>
                    ) : (
                        <span aria-hidden="true" className="shrink-0 text-sm text-gray-500">{badge.visible}</span>
                    )}
                </>
            )}
        </span>
    );
}
