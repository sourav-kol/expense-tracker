import { Expense, ExpenseFilter, Paged, Pagination, WeeklyExpenseSummary } from '@/src/types';
import { api } from './api.service';

export const getExpenses = async (pagination: Pagination, filter: ExpenseFilter = {}): Promise<Paged<Expense>> => {
    // axios drops undefined params, so an empty filter sends only page and pageSize.
    return api.get("/api/expenses", {
        params: {
            page: pagination.page,
            pageSize: pagination.pageSize,
            from: filter.from,
            to: filter.to,
        }
    })
        .then((res) => {
            return res.data
        });
}

// Expenses in `filter` grouped into weeks (Sunday to Saturday) in the viewer's timezone.
export const getWeeklyGroupedExpenses = async (filter: ExpenseFilter): Promise<WeeklyExpenseSummary[]> => {
    return api.post("/api/expenses/grouped", {
        from: filter.from,
        to: filter.to,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
        .then((res) => {
            return res.data
        });
}

export const getExpenseById = async (id: String): Promise<Expense> => { //todo: fix return type
    return api.get("/api/expenses/" + id)
        .then((res) => {
            return res.data;
        });
}

export const createExpenses = async (body: Expense): Promise<any> => { //todo: fix return type
    return api.post("/api/expenses", body)
        .then((res) => {
            return res.data;
        });
}