import { NavItems, Pagination } from "@/src/types";

export const Nav = () => {
    return {
        Items: [
            {
                Key: "/dashboard",
                selectLabel: c => c.navigation.dashboard
            },
            {
                Key: "/expense",
                selectLabel: c => c.navigation.expenses
            },
        ]
    } as NavItems
}

export const DefaultPaginationValue: Pagination = {
    page: 1,
    pageSize: 25
}

export const PageSizeOptions: number[] = [10, 25, 50, 100];

export const MaxPageSize = 100;

export const CATEGORY_KEYS: readonly string[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

export const Months: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];