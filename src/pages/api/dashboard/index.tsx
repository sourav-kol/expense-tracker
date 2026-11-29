import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { DashboardSummary } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';
import { toDate } from '@/src/helper/apiParsers';

const sumAmountInRange = (start: Date, end: Date) => ({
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
    res: NextApiResponse<DashboardSummary | string>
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
    const previous = previousStart && previousEnd ? { start: previousStart, end: previousEnd } : null;
    const matchStart = previous && previous.start < start ? previous.start : start;
    const matchEnd = previous && previous.end > end ? previous.end : end;

    const response = await aggregateExpensesInRange(matchStart, matchEnd, [
        {
            $group: {
                _id: null,
                total: sumAmountInRange(start, end),
                ...(previous ? { previousTotal: sumAmountInRange(previous.start, previous.end) } : {})
            }
        }
    ]);

    const result: DashboardSummary = {
        total: response[0]?.total || 0,
        ...(previous ? { previousTotal: response[0]?.previousTotal || 0 } : {})
    }
    res.status(200).json(result);
}

export default withAuth(withDb(handler));
