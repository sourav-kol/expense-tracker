export type BillingConfig = {
    billingCycleDay: number,
    defaultBudgetAmount: number,
};

export const BILLING_CONFIG: BillingConfig = {
    billingCycleDay: 12,
    defaultBudgetAmount: 12000,
};

function validateBillingConfig(config: BillingConfig): void {
    const { billingCycleDay, defaultBudgetAmount } = config;

    if (!Number.isInteger(billingCycleDay) || billingCycleDay < 1 || billingCycleDay > 28) {
        throw new Error(
            `Invalid BILLING_CONFIG.billingCycleDay: ${billingCycleDay}. ` +
            `It must be a whole number from 1 to 28 (days 29–31 don't exist in every month). ` +
            `Fix it in src/helper/billingHelper.ts.`
        );
    }

    if (typeof defaultBudgetAmount !== "number" || !Number.isFinite(defaultBudgetAmount) || defaultBudgetAmount <= 0) {
        throw new Error(
            `Invalid BILLING_CONFIG.defaultBudgetAmount: ${defaultBudgetAmount}. ` +
            `It must be a finite number greater than 0. Fix it in src/helper/billingHelper.ts.`
        );
    }
}

validateBillingConfig(BILLING_CONFIG);
