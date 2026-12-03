export const CURRENCY_SYMBOL = "₹";

export function formatCurrency(amount: number): string {
    return CURRENCY_SYMBOL + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

const LAKH = 100000;

export function formatShortAmount(amount: number, rounding: "down" | "up"): string {
    const round = rounding === "down" ? Math.floor : Math.ceil;
    if (amount >= LAKH) {
        return CURRENCY_SYMBOL + (round(amount / (LAKH / 10)) / 10).toLocaleString("en-IN", { maximumFractionDigits: 1 }) + "L";
    }
    return formatCurrency(round(amount));
}
