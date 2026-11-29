export enum Category {
    Food = 1,
    Shopping,
    Bills,
    Entertainment,
    Groceries,
    Transport,
    Rent,
    Health,
    Travel,
    PersonalCare,
    Gifts,
    Other
}

export type Expense = {
    _id: String,
    title: string,
    category: Category | string,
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
    year: number;
    weekNumber: number;
    weekStartDate: string | Date;
    totalAmount: number;
    expenses: Expense[];
}
