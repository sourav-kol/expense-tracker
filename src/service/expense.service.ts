import { Expense, ExpenseFilter, Paged, Pagination, WeeklyExpenseSummary } from '@/src/types';
import { api } from './api.service';

export const getExpenses = async (pagination: Pagination, filter: ExpenseFilter = {}): Promise<Paged<Expense>> => {
    return api.get("/api/expenses", {
        params: {
            page: pagination.page,
            pageSize: pagination.pageSize,
            from: filter.from,
            to: filter.to,
            q: filter.q || undefined,
            category: filter.category || undefined,
        }
    })
        .then((res) => {
            return res.data
        });
}

export const getWeeklyGroupedExpenses = async (filter: ExpenseFilter): Promise<WeeklyExpenseSummary[]> => {
    return api.post("/api/expenses/grouped", {
        from: filter.from,
        to: filter.to,
        q: filter.q || undefined,
        category: filter.category || undefined,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
        .then((res) => {
            return res.data
        });
}

export const getExpenseById = async (id: String): Promise<Expense> => {
    return api.get("/api/expenses/" + id)
        .then((res) => {
            return res.data;
        });
}

export const createExpenses = async (body: Expense): Promise<any> => {
    return api.post("/api/expenses", body)
        .then((res) => {
            return res.data;
        });
}