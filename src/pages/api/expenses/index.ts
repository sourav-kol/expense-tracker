import type { NextApiRequest, NextApiResponse } from 'next';
import { ExpenseModel } from '@/src/model/expense';
import { v4 } from 'uuid';
import { Expense, Paged } from "@/src/types";
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<Paged<Expense> | string>
) {
    switch (req.method) {
        case 'POST': {
            await ExpenseModel.create({ ...req.body, _id: v4() });
            return res.status(200).json("success!!");
        }
        case 'GET': {
            const pageSize: number = parseInt(req.query.pageSize as string) || 10;
            const page: number = parseInt(req.query.page as string) || 1;

            const expenses = await ExpenseModel.find({}).sort({ createdDate: 'desc' }).skip((page - 1) * pageSize).limit(pageSize);
            const total = await ExpenseModel.countDocuments();
            const result: Paged<Expense> = {
                data: expenses as Expense[],
                total: total
            }
            return res.status(200).json(result);
        }
        default:
            return res.status(405).json("Method not allowed");
    }
}

export default withAuth(withDb(handler));
