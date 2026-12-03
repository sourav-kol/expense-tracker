export type BudgetKind = "cycle" | "week";

export type BudgetItem = {
    category: string,
    amount: number,
}

export type Budget = {
    _id: string,
    kind: BudgetKind,
    periodKey: string,
    startDate: string,
    endDate: string,
    items: BudgetItem[],
    createdDate: string,
    updatedDate: string,
}

export type SaveBudgetRequest = {
    kind: BudgetKind,
    key: string,
    startDate: Date | string,
    endDate: Date | string,
    items: BudgetItem[],
}

export type BudgetResponse = {
    budget: Budget | null,
    previous: Budget | null,
}

export type BudgetSpentItem = BudgetItem & {
    spent: number,
}

export type BudgetSpentResponse = {
    items: BudgetSpentItem[],
}
