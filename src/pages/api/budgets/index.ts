import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 } from 'uuid';
import { BudgetModel } from '@/src/model/budget';
import { Budget, BudgetKind, BudgetResponse } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';

const BUDGET_KINDS: BudgetKind[] = ["cycle", "week"];
const MAX_BUDGET_AMOUNT = 1_000_000_000;
const PERIOD_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DUPLICATE_KEY_ERROR = 11000;

type BudgetApiResponse = BudgetResponse | Budget | string;

const firstValue = (value: unknown) => Array.isArray(value) ? value[0] : value;

const isBudgetKind = (value: unknown): value is BudgetKind =>
    typeof value === "string" && (BUDGET_KINDS as string[]).includes(value);

const isPeriodKey = (value: unknown): value is string => {
    if (typeof value !== "string" || !PERIOD_KEY_PATTERN.test(value)) {
        return false;
    }
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const toIsoDate = (value: unknown): Date | null => {
    if (typeof value !== "string" || !ISO_DATE_PATTERN.test(value)) {
        return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const toAmount = (value: unknown): number | null =>
    typeof value === "number" && Number.isFinite(value) && value > 0 && value <= MAX_BUDGET_AMOUNT ? value : null;

const getBudget = async (req: NextApiRequest, res: NextApiResponse<BudgetApiResponse>) => {
    const kind = firstValue(req.query.kind);
    const key = firstValue(req.query.key);
    if (!isBudgetKind(kind)) {
        return res.status(400).json("Invalid kind: use 'cycle' or 'week'");
    }
    if (!isPeriodKey(key)) {
        return res.status(400).json("Invalid key: use a real date as yyyy-mm-dd");
    }

    const [budget, previous] = await Promise.all([
        BudgetModel.findOne({ kind, periodKey: key }).lean(),
        BudgetModel.findOne({ kind, periodKey: { $lt: key } }).sort({ periodKey: -1 }).lean(),
    ]);

    return res.status(200).json({ budget: (budget as Budget | null) ?? null, previous: (previous as Budget | null) ?? null });
};

const saveBudget = async (req: NextApiRequest, res: NextApiResponse<BudgetApiResponse>) => {
    const { kind, key, startDate, endDate, amount } = req.body ?? {};

    if (!isBudgetKind(kind)) {
        return res.status(400).json("Invalid kind: use 'cycle' or 'week'");
    }
    if (!isPeriodKey(key)) {
        return res.status(400).json("Invalid key: use a real date as yyyy-mm-dd");
    }
    const start = toIsoDate(startDate);
    const end = toIsoDate(endDate);
    if (!start || !end) {
        return res.status(400).json("Invalid dates: startDate and endDate must be ISO dates");
    }
    if (start >= end) {
        return res.status(400).json("Invalid dates: startDate must be before endDate");
    }
    const value = toAmount(amount);
    if (value === null) {
        return res.status(400).json(`Invalid amount: use a number greater than 0 and at most ${MAX_BUDGET_AMOUNT}`);
    }

    const upsert = () => {
        const now = new Date();
        return BudgetModel.findOneAndUpdate(
            { kind, periodKey: key },
            {
                $set: { startDate: start, endDate: end, amount: value, updatedDate: now },
                $setOnInsert: { _id: v4(), createdDate: now },
            },
            { upsert: true, new: true, runValidators: true }
        ).lean();
    };

    let saved;
    try {
        saved = await upsert();
    } catch (err: any) {
        if (err?.code !== DUPLICATE_KEY_ERROR) {
            throw err;
        }
        saved = await upsert();
    }

    return res.status(200).json(saved as unknown as Budget);
};

const handler = async function handler(
    req: NextApiRequest,
    res: NextApiResponse<BudgetApiResponse>
) {
    switch (req.method) {
        case 'GET':
            return getBudget(req, res);
        case 'PUT':
            return saveBudget(req, res);
        default:
            return res.status(405).json("Method not allowed");
    }
}

export default withAuth(withDb(handler));
