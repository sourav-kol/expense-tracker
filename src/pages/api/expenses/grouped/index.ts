import type { NextApiRequest, NextApiResponse } from 'next';
import { ExpenseModel } from '@/src/model/expense';
import { WeeklyExpenseSummary } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const toDate = (value: unknown): Date | null => {
    if (typeof value !== 'string' || !value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

// IANA timezone from the client (e.g. "Asia/Kolkata"), so weeks follow the viewer's calendar.
const toTimezone = (value: unknown): string => {
    if (typeof value !== 'string' || !value) return 'UTC';
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: value });
        return value;
    } catch {
        return 'UTC';
    }
};

// Body: { from, to, tz }. `from` inclusive, `to` exclusive (ISO instants).
// Returns one entry per week (Sunday to Saturday in `tz`), newest first, each with its expenses newest first.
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

    const result: WeeklyExpenseSummary[] = await ExpenseModel.aggregate([
        { $match: { createdDate: { $gte: from, $lt: to } } },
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
