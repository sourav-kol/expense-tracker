import type { NextApiRequest, NextApiResponse } from 'next';
import { ExpenseModel } from '@/src/model/expense';
import { v4 } from 'uuid';
import { Expense, Paged } from "@/src/types";
import { DefaultPaginationValue, MaxPageSize } from '@/src/constants/appConstants';
import { buildSearchConditions, isCategoryKey } from '@/src/helper/expenseSearchHelper';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const firstValue = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

const parsePositiveInt = (value: string | string[] | undefined, fallback: number) => {
    const parsed = parseInt(firstValue(value) ?? '', 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseOptionalDate = (value: string | string[] | undefined): Date | null | undefined => {
    const raw = firstValue(value);
    if (!raw) {
        return null;
    }
    const date = new Date(raw);
    return Number.isNaN(date.getTime()) ? undefined : date;
};

const listExpenses = async (req: NextApiRequest, res: NextApiResponse<Paged<Expense> | string>) => {
    const page = parsePositiveInt(req.query.page, DefaultPaginationValue.page);
    const pageSize = Math.min(parsePositiveInt(req.query.pageSize, DefaultPaginationValue.pageSize), MaxPageSize);

    const from = parseOptionalDate(req.query.from);
    const to = parseOptionalDate(req.query.to);
    if (from === undefined || to === undefined) {
        return res.status(400).json("Invalid date filter: 'from' and 'to' must be ISO dates");
    }
    if (from && to && from >= to) {
        return res.status(400).json("Invalid date filter: 'from' must be before 'to'");
    }

    const search = buildSearchConditions(firstValue(req.query.q), firstValue(req.query.category));
    if (search.error !== undefined) {
        return res.status(400).json(search.error);
    }

    const createdDate: Record<string, Date> = {};
    if (from) createdDate.$gte = from;
    if (to) createdDate.$lt = to;
    const query = {
        ...(Object.keys(createdDate).length ? { createdDate } : {}),
        ...search.conditions,
    };

    const [expenses, total, sums] = await Promise.all([
        ExpenseModel.find(query).sort({ createdDate: 'desc' }).skip((page - 1) * pageSize).limit(pageSize),
        ExpenseModel.countDocuments(query),
        ExpenseModel.aggregate([
            { $match: query },
            { $group: { _id: null, totalAmount: { $sum: "$amount" } } },
        ]),
    ]);

    return res.status(200).json({ data: expenses as Expense[], total, totalAmount: sums[0]?.totalAmount ?? 0 });
};

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<Paged<Expense> | string>
) {
    switch (req.method) {
        case 'POST': {
            if (!isCategoryKey(String(req.body?.category))) {
                return res.status(400).json("Invalid category");
            }
            await ExpenseModel.create({ ...req.body, _id: v4() });
            return res.status(200).json("success!!");
        }
        case 'GET':
            return listExpenses(req, res);
        default:
            return res.status(405).json("Method not allowed");
    }
}

export default withAuth(withDb(handler));
