import type { NextApiRequest, NextApiResponse } from 'next';
import { BudgetModel } from '@/src/model/budget';
import { aggregateExpensesInRange } from '@/src/model/expense';
import { Budget, BudgetSpentResponse } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';
import { firstValue, parseBudgetPeriod, toDate } from '@/src/helper/apiParsers';

type CategorySpent = { _id: string, spent: number };

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<BudgetSpentResponse | string>
) {
    if (req.method !== 'GET') {
        return res.status(405).json("Method not allowed");
    }

    const period = parseBudgetPeriod(firstValue(req.query.kind), firstValue(req.query.key));
    if ("error" in period) {
        return res.status(400).json(period.error);
    }
    const start = toDate(firstValue(req.query.startDate));
    const end = toDate(firstValue(req.query.endDate));
    if (!start || !end || start >= end) {
        return res.status(400).json("Invalid dates: startDate and endDate must be ISO dates, with startDate before endDate");
    }

    const budget = await BudgetModel.findOne({ kind: period.kind, periodKey: period.key }).lean() as Budget | null;
    if (!budget?.items?.length) {
        return res.status(200).json({ items: [] });
    }

    const categories = budget.items.map(item => item.category);
    const totals: CategorySpent[] = await aggregateExpensesInRange(start, end, [
        { $match: { category: { $in: categories } } },
        { $group: { _id: "$category", spent: { $sum: "$amount" } } },
    ]);
    const spentByCategory = new Map(totals.map(total => [total._id, total.spent]));

    return res.status(200).json({
        items: budget.items.map(item => ({
            category: item.category,
            amount: item.amount,
            spent: spentByCategory.get(item.category) ?? 0,
        })),
    });
}

export default withAuth(withDb(handler));
