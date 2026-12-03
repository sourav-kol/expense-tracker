import { BudgetItem, BudgetSpentItem, CategoryTotal } from "@/src/types";
import { BudgetStatus, getBudgetStatus } from "@/src/helper/budgetHelper";
import { CATEGORY_KEYS } from "@/src/constants/appConstants";

export type CategoryBudgetRow = {
    category: string,
    budget: number,
    spent: number,
    status: BudgetStatus,
}

export type CategoryBudgetView = {
    totalBudget: number,
    overall: BudgetStatus,
    rows: CategoryBudgetRow[],
    overCount: number,
    nearCount: number,
    unbudgeted: { total: number, categories: string[] },
    unbudgetedRows: { category: string, spent: number }[],
}

export const getCategoryBudgetView = (items: BudgetItem[], spentByCategory: CategoryTotal[]): CategoryBudgetView => {
    const spentMap = new Map<string, number>();
    for (const entry of spentByCategory) {
        const key = String(entry.category);
        spentMap.set(key, (spentMap.get(key) ?? 0) + (entry.totalAmount ?? 0));
    }

    const budgeted = new Set(items.map(item => item.category));
    const totalBudget = items.reduce((sum, item) => sum + item.amount, 0);

    const rows = items
        .map(item => {
            const spent = spentMap.get(item.category) ?? 0;
            return { category: item.category, budget: item.amount, spent, status: getBudgetStatus(spent, item.amount) };
        })
        .sort((a, b) => b.status.percent - a.status.percent);

    const spentInBudgeted = rows.reduce((sum, row) => sum + row.spent, 0);

    const unbudgetedRows = Array.from(new Set([...CATEGORY_KEYS, ...Array.from(spentMap.keys())]))
        .filter(category => !budgeted.has(category))
        .map(category => ({ category, spent: spentMap.get(category) ?? 0 }))
        .sort((a, b) => b.spent - a.spent);

    const unbudgetedSpent = unbudgetedRows.filter(row => row.spent > 0);

    return {
        totalBudget,
        overall: getBudgetStatus(spentInBudgeted, totalBudget),
        rows,
        overCount: rows.filter(row => row.status.state === "over").length + unbudgetedSpent.length,
        nearCount: rows.filter(row => row.status.state === "near").length,
        unbudgeted: {
            total: unbudgetedSpent.reduce((sum, row) => sum + row.spent, 0),
            categories: unbudgetedSpent.map(row => row.category),
        },
        unbudgetedRows,
    };
};

export const getCategoryStatusMap = (items: BudgetSpentItem[]): Record<string, BudgetStatus> =>
    Object.fromEntries(items.map(item => [item.category, getBudgetStatus(item.spent, item.amount)]));
