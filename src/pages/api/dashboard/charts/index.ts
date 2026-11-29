import type { NextApiRequest, NextApiResponse } from 'next'
import { aggregateExpensesInRange } from '@/src/model/expense';
import { CategoryTotal } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';
import { toDate } from '@/src/helper/apiParsers';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<CategoryTotal[] | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const start = toDate(req.body.startDate);
    const end = toDate(req.body.endDate);
    if (!start || !end) {
        return res.status(400).json("startDate and endDate are required ISO dates");
    }

    const response = await aggregateExpensesInRange(start, end, [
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
    const result: CategoryTotal[] = response.map((item) => ({
        percent: (item.totalAmount / sum) * 100,
        category: item.category,
        totalAmount: item.totalAmount
    }));

    res.status(200).json(result);
}

export default withAuth(withDb(handler));
