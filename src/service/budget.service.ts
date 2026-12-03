import { Budget, BudgetKind, BudgetResponse, BudgetSpentResponse, PeriodRange, SaveBudgetRequest } from '@/src/types';
import { api } from './api.service';

export const getBudget = async (kind: BudgetKind, key: string): Promise<BudgetResponse> => {
    return api.get("/api/budgets", { params: { kind, key } })
        .then(res => res.data);
}

export const getBudgetSpent = async (kind: BudgetKind, key: string, range: PeriodRange): Promise<BudgetSpentResponse> => {
    const params = { kind, key, startDate: range.startDate.toISOString(), endDate: range.endDate.toISOString() };
    return api.get("/api/budgets/spent", { params })
        .then(res => res.data);
}

export const saveBudget = async (body: SaveBudgetRequest): Promise<Budget> => {
    return api.put("/api/budgets", body)
        .then(res => res.data);
}
