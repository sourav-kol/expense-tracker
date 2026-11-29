import { CATEGORY_KEYS } from "@/src/constants/appConstants";

export type BillingConfig = {
    billingCycleDay: number,
    defaultBudgetCategories: string[],
    newCategoryBudgetAmount: number,
};

export const BILLING_CONFIG: BillingConfig = {
    billingCycleDay: 12,
    defaultBudgetCategories: ["1", "2", "3", "4"],
    newCategoryBudgetAmount: 1000,
};

function validateBillingConfig(config: BillingConfig): void {
    const { billingCycleDay, defaultBudgetCategories, newCategoryBudgetAmount } = config;

    if (!Number.isInteger(billingCycleDay) || billingCycleDay < 1 || billingCycleDay > 28) {
        throw new Error(`Invalid billing cycle day: ${billingCycleDay}. It must be a whole number from 1 to 28.`);
    }

    if (!Array.isArray(defaultBudgetCategories)) {
        throw new Error("Invalid default budget categories: they must be a list of category keys.");
    }

    const validKeys = CATEGORY_KEYS;
    const seen = new Set<string>();
    for (const category of defaultBudgetCategories) {
        if (typeof category !== "string" || !validKeys.includes(category)) {
            throw new Error(`Invalid default budget category: ${JSON.stringify(category)} is not a known category.`);
        }
        if (seen.has(category)) {
            throw new Error(`Invalid default budget categories: category ${category} is listed more than once.`);
        }
        seen.add(category);
    }

    if (typeof newCategoryBudgetAmount !== "number" || !Number.isFinite(newCategoryBudgetAmount) || newCategoryBudgetAmount <= 0) {
        throw new Error(`Invalid new category budget amount: ${newCategoryBudgetAmount}. It must be a number greater than 0.`);
    }
}

validateBillingConfig(BILLING_CONFIG);
