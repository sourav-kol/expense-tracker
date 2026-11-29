import { DefaultCategory } from "@/src/constants/appConstants";

export const MAX_SEARCH_LENGTH = 100;

const REGEX_SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

export const escapeRegex = (text: string) => text.replace(REGEX_SPECIAL_CHARACTERS, "\\$&");

export const isCategoryKey = (value: unknown): value is string =>
    typeof value === "string" && Object.prototype.hasOwnProperty.call(DefaultCategory, value);

export type ExpenseSearchConditions = {
    title?: { $regex: string, $options: string },
    category?: string,
};

type SearchResult = { conditions: ExpenseSearchConditions, error?: undefined } | { conditions?: undefined, error: string };

const isBlank = (value: unknown) => value === undefined || value === null || value === "";

export const buildSearchConditions = (q: unknown, category: unknown): SearchResult => {
    const conditions: ExpenseSearchConditions = {};

    if (!isBlank(q)) {
        if (typeof q !== "string") {
            return { error: "Invalid search: q must be text" };
        }
        const text = q.trim().slice(0, MAX_SEARCH_LENGTH);
        if (text) {
            conditions.title = { $regex: escapeRegex(text), $options: "i" };
        }
    }

    if (!isBlank(category)) {
        if (!isCategoryKey(category)) {
            return { error: "Invalid category" };
        }
        conditions.category = category;
    }

    return { conditions };
};
