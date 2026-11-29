import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { DashBoard } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/AuthMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<DashBoard | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const response = await aggregateExpensesInRange(req.body.startDate, req.body.endDate, [
        {
            $group: {
                _id: null,
                total: { $sum: "$amount" }
            }
        }
    ]);

    const result: DashBoard = {
        currentMonthExpense: response[0]?.total || 0
    }
    res.status(200).json(result);
}

export default withAuth(withDb(handler));
