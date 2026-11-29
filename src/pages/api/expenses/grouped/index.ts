import type { NextApiRequest, NextApiResponse } from 'next';
import { ExpenseModel } from '@/src/model/expense';
import { WeeklyExpenseSummary } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<WeeklyExpenseSummary[] | string>
) {
    if (req.method !== 'POST') {
        return res.status(405).json("Method not allowed");
    }

    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28); // 4 weeks * 7 days

    const result: WeeklyExpenseSummary[] = await ExpenseModel.aggregate([
        {
            $match: {
                createdDate: { $gte: fourWeeksAgo }
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: "$createdDate" },
                    week: { $week: "$createdDate" }
                },
                expenses: { $push: "$$ROOT" },
                totalAmount: { $sum: "$amount" },
                weekStartDate: { $min: "$createdDate" }
            }
        },
        { $sort: { "_id.year": -1, "_id.week": -1 } },
        {
            $project: {
                _id: 0,
                weekNumber: "$_id.week",
                year: "$_id.year",
                totalAmount: 1,
                expenses: 1,
                weekStartDate: 1
            }
        }
    ]);
    res.status(200).json(result);
}

export default withAuth(withDb(handler));
