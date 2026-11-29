export function replaceMergeFields(template: string, replacements: { [key: string]: string }): string {
    return template.replace(/{{(.*?)}}/g, (match, key) => {
        return replacements[key.trim()] || match;
    });
}

// "₹18,420" with Indian digit grouping.
export function formatCurrency(amount: number): string {
    return "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
