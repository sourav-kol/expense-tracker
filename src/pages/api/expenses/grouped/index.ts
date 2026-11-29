import type { NextApiRequest, NextApiResponse } from 'next';
import { ExpenseModel } from '@/src/model/expense';
import { WeeklyExpenseSummary } from '@/src/types';
import { buildSearchConditions } from '@/src/helper/expenseSearchHelper';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const toDate = (value: unknown): Date | null => {
    if (typeof value !== 'string' || !value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const toTimezone = (value: unknown): string => {
    if (typeof value !== 'string' || !value) return 'UTC';
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: value });
        return value;
    } catch {
        return 'UTC';
    }
};

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<WeeklyExpenseSummary[] | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const from = toDate(req.body?.from);
    const to = toDate(req.body?.to);
    if (!from || !to || from >= to) {
        return res.status(400).json("'from' and 'to' are required ISO dates, with 'from' before 'to'");
    }
    const timezone = toTimezone(req.body?.tz);

    const search = buildSearchConditions(req.body?.q, req.body?.category);
    if (search.error !== undefined) {
        return res.status(400).json(search.error);
    }

    const result: WeeklyExpenseSummary[] = await ExpenseModel.aggregate([
        { $match: { createdDate: { $gte: from, $lt: to }, ...search.conditions } },
        { $sort: { createdDate: -1 } },
        {
            $group: {
                _id: { $dateTrunc: { date: "$createdDate", unit: "week", startOfWeek: "sunday", timezone } },
                expenses: { $push: "$$ROOT" },
                totalAmount: { $sum: "$amount" },
            }
        },
        { $sort: { _id: -1 } },
        {
            $project: {
                _id: 0,
                weekStartDate: "$_id",
                year: { $year: { date: "$_id", timezone } },
                weekNumber: { $week: { date: "$_id", timezone } },
                totalAmount: 1,
                expenses: 1,
            }
        }
    ]);
    res.status(200).json(result);
}

export default withAuth(withDb(handler));
