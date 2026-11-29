import type { NextApiRequest, NextApiResponse } from 'next'
import { ExpenseModel } from '@/src/model/expense';
import { Expense } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<Expense | string>
) {
    const { id } = req.query;
    if (!id) {
        return res.status(400).json("Id cannot be null");
    }

    if (req.method !== 'GET') {
        return res.status(405).json("Method not allowed");
    }

    const result = await ExpenseModel.findById(id);
    if (!result) {
        return res.status(404).json("Expense not found");
    }
    return res.status(200).json(result);
}

export default withAuth(withDb(handler));
