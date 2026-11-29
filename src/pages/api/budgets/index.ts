import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 } from 'uuid';
import { BudgetModel } from '@/src/model/budget';
import { Budget, BudgetItem, BudgetKind, BudgetResponse } from '@/src/types';
import { withAuth, withDb } from '@/src/helper/authMiddleware';
import { isCategoryKey } from '@/src/helper/categoryHelper';
import { MAX_BUDGET_AMOUNT } from '@/src/helper/budgetHelper';
import { firstValue } from '@/src/helper/apiParsers';
import { CATEGORY_KEYS } from '@/src/constants/appConstants';

const BUDGET_KINDS: BudgetKind[] = ["cycle", "week"];
const PERIOD_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DUPLICATE_KEY_ERROR = 11000;
const MAX_BUDGET_ITEMS = CATEGORY_KEYS.length;

type BudgetApiResponse = BudgetResponse | Budget | string;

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

type ItemsResult = { items: BudgetItem[] } | { error: string };

const toItems = (value: unknown): ItemsResult => {
    if (!Array.isArray(value) || value.length < 1 || value.length > MAX_BUDGET_ITEMS) {
        return { error: `Invalid items: use a list of 1 to ${MAX_BUDGET_ITEMS} category budgets` };
    }
    const seen = new Set<string>();
    const items: BudgetItem[] = [];
    for (const entry of value) {
        const category = entry?.category;
        if (!isCategoryKey(category)) {
            return { error: "Invalid items: each category must be a known category" };
        }
        if (seen.has(category)) {
            return { error: "Invalid items: each category can appear only once" };
        }
        const amount = toAmount(entry?.amount);
        if (amount === null) {
            return { error: `Invalid items: each amount must be a number greater than 0 and at most ${MAX_BUDGET_AMOUNT}` };
        }
        seen.add(category);
        items.push({ category, amount });
    }
    return { items };
};

type PeriodResult = { kind: BudgetKind, key: string } | { error: string };

const parsePeriod = (kind: unknown, key: unknown): PeriodResult => {
    if (!isBudgetKind(kind)) {
        return { error: "Invalid kind: use 'cycle' or 'week'" };
    }
    if (!isPeriodKey(key)) {
        return { error: "Invalid key: use a real date as yyyy-mm-dd" };
    }
    return { kind, key };
};

const retryOnDuplicateKey = async <T,>(run: () => Promise<T>): Promise<T> => {
    try {
        return await run();
    } catch (err: any) {
        if (err?.code !== DUPLICATE_KEY_ERROR) {
            throw err;
        }
        return run();
    }
};

const getBudget = async (req: NextApiRequest, res: NextApiResponse<BudgetApiResponse>) => {
    const period = parsePeriod(firstValue(req.query.kind), firstValue(req.query.key));
    if ("error" in period) {
        return res.status(400).json(period.error);
    }
    const { kind, key } = period;

    const [budget, previous] = await Promise.all([
        BudgetModel.findOne({ kind, periodKey: key }).lean(),
        BudgetModel.findOne({ kind, periodKey: { $lt: key }, "items.0": { $exists: true } }).sort({ periodKey: -1 }).lean(),
    ]);

    return res.status(200).json({ budget: (budget as Budget | null) ?? null, previous: (previous as Budget | null) ?? null });
};

const saveBudget = async (req: NextApiRequest, res: NextApiResponse<BudgetApiResponse>) => {
    const { startDate, endDate, items } = req.body ?? {};
    const period = parsePeriod(req.body?.kind, req.body?.key);
    if ("error" in period) {
        return res.status(400).json(period.error);
    }
    const { kind, key } = period;
    const start = toIsoDate(startDate);
    const end = toIsoDate(endDate);
    if (!start || !end) {
        return res.status(400).json("Invalid dates: startDate and endDate must be ISO dates");
    }
    if (start >= end) {
        return res.status(400).json("Invalid dates: startDate must be before endDate");
    }
    const parsed = toItems(items);
    if ("error" in parsed) {
        return res.status(400).json(parsed.error);
    }

    const upsert = () => {
        const now = new Date();
        return BudgetModel.findOneAndUpdate(
            { kind, periodKey: key },
            {
                $set: { startDate: start, endDate: end, items: parsed.items, updatedDate: now },
                $unset: { amount: "" },
                $setOnInsert: { _id: v4(), createdDate: now },
            },
            { upsert: true, new: true, runValidators: true }
        ).lean();
    };

    const saved = await retryOnDuplicateKey(upsert);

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
