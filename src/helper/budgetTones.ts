import { BudgetState } from "@/src/helper/budgetHelper";
import { CaptionSelector } from "@/src/constants/captions";

export const BUDGET_TONES: Record<BudgetState, { selectLabel: CaptionSelector, bar: string, pillBg: string, pillText: string }> = {
    ok: { selectLabel: c => c.budget.statusOnTrack, bar: "#0D9488", pillBg: "#CCFBF1", pillText: "#115E59" },
    near: { selectLabel: c => c.budget.statusNearLimit, bar: "#D97706", pillBg: "#FEF3C7", pillText: "#92400E" },
    over: { selectLabel: c => c.budget.statusOver, bar: "#DC2626", pillBg: "#FEE2E2", pillText: "#991B1B" },
};
