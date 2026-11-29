export const firstValue = <T,>(value: T | T[] | undefined): T | undefined =>
    Array.isArray(value) ? value[0] : value;

export const toDate = (value: unknown): Date | null => {
    if (typeof value !== "string" || !value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};
