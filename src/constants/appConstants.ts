import { NavItems, Pagination } from "@/src/types";

export const Nav = () => {
    return {
        Items: [
            {
                Key: "/dashboard",
                Label: "Dashboard"
            },
            {
                Key: "/expense",
                Label: "Expenses"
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

export const DefaultCategory:Record<string, string> = {
    "1": 'Food',
    "2": 'Shopping',
    "3": 'Bills',
    "4": 'Entertainment',
    "5": 'Groceries',
    "6": 'Transport',
    "7": 'Rent & Housing',
    "8": 'Health',
    "9": 'Travel',
    "10": 'Personal Care',
    "11": 'Gifts & Donations',
    "12": 'Other',
}

export const Months: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];