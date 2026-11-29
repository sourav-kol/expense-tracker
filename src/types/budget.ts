export type BudgetKind = "cycle" | "week";

export type Budget = {
    _id: string,
    kind: BudgetKind,
    periodKey: string,
    startDate: string,
    endDate: string,
    amount: number,
    createdDate: string,
    updatedDate: string,
}

export type SaveBudgetRequest = {
    kind: BudgetKind,
    key: string,
    startDate: Date | string,
    endDate: Date | string,
    amount: number,
}

export type BudgetResponse = {
    budget: Budget | null,
    previous: Budget | null,
}
