import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { DonutChartData } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<DonutChartData[] | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const response = await aggregateExpensesInRange(req.body.startDate, req.body.endDate, [
        {
            $group: {
                _id: "$category",
                totalAmount: { $sum: "$amount" }
            }
        },
        {
            $project: {
                _id: 0,
                category: "$_id",
                totalAmount: 1
            }
        }
    ]);

    const sum = response.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const result: DonutChartData[] = response.map((item) => ({
        part: ((item.totalAmount / sum) * 100).toString(),
        category: item.category,
        totalAmount: item.totalAmount
    }));

    res.status(200).json(result);
}

export default withAuth(withDb(handler));
