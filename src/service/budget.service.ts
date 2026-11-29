import { Budget, BudgetKind, BudgetResponse, SaveBudgetRequest } from '@/src/types';
import { api } from './api.service';

export const getBudget = async (kind: BudgetKind, key: string): Promise<BudgetResponse> => {
    return api.get("/api/budgets", { params: { kind, key } })
        .then((res) => {
            return res.data
        });
}

export const saveBudget = async (body: SaveBudgetRequest): Promise<Budget> => {
    return api.put("/api/budgets", body)
        .then((res) => {
            return res.data
        });
}
