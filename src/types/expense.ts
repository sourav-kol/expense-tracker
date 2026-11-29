export type Expense = {
    _id: string,
    title: string,
    category: string,
    amount: number,
    createdDate: string,
    description?: string
}

export type ExpenseFilter = {
    from?: string,
    to?: string,
    q?: string,
    category?: string,
}

export type WeeklyExpenseSummary = {
    weekStartDate: string | Date;
    totalAmount: number;
    expenses: Expense[];
}
