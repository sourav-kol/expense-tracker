import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { BarChartData } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<BarChartData[] | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const result: BarChartData[] = await aggregateExpensesInRange(req.body.startDate, req.body.endDate, [
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m", date: "$createdDate" } },
                totalAmount: { $sum: "$amount" },
            },
        },
        {
            $project: {
                _id: 0,
                month: "$_id",
                totalAmount: 1
            }
        },
        {
            $sort: { month: 1 } // Ascending order by YYYY-MM
        }
    ]);

    res.status(200).json(result);
}

export default withAuth(withDb(handler));
