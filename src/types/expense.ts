export enum Category {
    Food = 1,
    Shopping,
    Bills,
    Entertainment
}

export type Expense = {
    _id: String,
    title: string,
    category: Category | string, //todo: fix this
    amount: number,
    createdDate: string,
    // Free-text notes; stored as `description` in the database.
    description?: string
}

// Date range for listing expenses, as ISO instants. `from` is inclusive, `to` is exclusive.
export type ExpenseFilter = {
    from?: string,
    to?: string,
}

export type WeeklyExpenseSummary = {
    year: number;
    weekNumber: number;
    weekStartDate: string | Date;
    totalAmount: number;
    expenses: Expense[];
}
