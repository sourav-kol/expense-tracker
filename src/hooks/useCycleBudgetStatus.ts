import { useEffect, useState } from "react";
import { BudgetStatus } from "@/src/helper/budgetHelper";
import { getCategoryStatusMap } from "@/src/helper/categoryBudgetHelper";
import { getBillingRange, getPeriodKey } from "@/src/helper/periodHelper";
import { getBudgetSpent } from "@/src/service/budget.service";

export const useCycleBudgetStatus = (): Record<string, BudgetStatus> | null => {
    const [statuses, setStatuses] = useState<Record<string, BudgetStatus> | null>(null);

    useEffect(() => {
        let cancelled = false;
        const range = getBillingRange(new Date());
        getBudgetSpent("cycle", getPeriodKey(range), range)
            .then(response => {
                if (!cancelled && response?.items?.length) {
                    setStatuses(getCategoryStatusMap(response.items));
                }
            })
            .catch(console.error);
        return () => {
            cancelled = true;
        };
    }, []);

    return statuses;
};
