import { NavItem, Pagination } from "@/src/types";

export const NAV_ITEMS: NavItem[] = [
    { href: "/dashboard", selectLabel: captions => captions.navigation.dashboard },
    { href: "/expense", selectLabel: captions => captions.navigation.expenses },
];

export const TOKEN_STORAGE_KEY = "token";

export const TOKEN_HEADER = "x-token";

export const DEFAULT_PAGINATION: Pagination = {
    page: 1,
    pageSize: 25
}

export const PAGE_SIZE_OPTIONS: number[] = [10, 25, 50, 100];

export const MAX_PAGE_SIZE = 100;

export const CATEGORY_KEYS: readonly string[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];

export const MONTH_LABELS: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const FIRST_EXPENSE_DATE = "2024-12-16T13:22:25.195Z";
