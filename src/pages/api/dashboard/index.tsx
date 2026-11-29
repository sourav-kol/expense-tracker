import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { DashBoard } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const toDate = (value: unknown): Date | null => {
    if (value === undefined || value === null || value === '') return null;
    const date = new Date(value as string);
    return Number.isNaN(date.getTime()) ? null : date;
};

// Sums `amount` for documents whose createdDate is within [start, end): start inclusive, end exclusive.
const sumWhenBetween = (start: Date, end: Date) => ({
    $sum: {
        $cond: [
            { $and: [{ $gte: ["$createdDate", start] }, { $lt: ["$createdDate", end] }] },
            "$amount",
            0
        ]
    }
});

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<DashBoard | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const start = toDate(req.body.startDate);
    const end = toDate(req.body.endDate);
    if (!start || !end) {
        return res.status(400).json("startDate and endDate are required ISO dates");
    }

    const previousStart = toDate(req.body.previousStartDate);
    const previousEnd = toDate(req.body.previousEndDate);
    const hasPrevious = Boolean(previousStart && previousEnd);

    // One query covering both periods; each total only counts its own range.
    const matchStart = hasPrevious && previousStart! < start ? previousStart! : start;
    const matchEnd = hasPrevious && previousEnd! > end ? previousEnd! : end;

    const response = await aggregateExpensesInRange(matchStart, matchEnd, [
        {
            $group: {
                _id: null,
                total: sumWhenBetween(start, end),
                ...(hasPrevious ? { previousTotal: sumWhenBetween(previousStart!, previousEnd!) } : {})
            }
        }
    ]);

    const result: DashBoard = {
        currentMonthExpense: response[0]?.total || 0,
        ...(hasPrevious ? { previousExpense: response[0]?.previousTotal || 0 } : {})
    }
    res.status(200).json(result);
}

export default withAuth(withDb(handler));
