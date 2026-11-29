export const BUDGET_NEAR_THRESHOLD = 0.8;

const FLOAT_TOLERANCE = 1e-9;

export type BudgetState = "ok" | "near" | "over";

export type BudgetStatus = {
    remaining: number,
    overBy: number,
    percent: number,
    state: BudgetState,
}

export const getBudgetStatus = (spent: number, amount: number): BudgetStatus => {
    const remaining = amount - spent;
    const overBy = Math.max(0, spent - amount);
    const percent = spent / amount * 100;
    const state: BudgetState = spent > amount
        ? "over"
        : spent - amount * BUDGET_NEAR_THRESHOLD >= -FLOAT_TOLERANCE
            ? "near"
            : "ok";
    return { remaining, overBy, percent, state };
}
