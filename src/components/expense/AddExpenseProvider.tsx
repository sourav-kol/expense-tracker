import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { Plus } from "lucide-react";
import { Expense } from "@/src/types";
import { createExpenses } from "@/src/service/expense.service";
import { Button } from "@/src/components/ui/Button";
import AddExpenseDrawer from "@/src/components/expense/AddDrawer";

type AddExpenseContextValue = {
    // Opens the Add Expense drawer from anywhere.
    openAddExpense: () => void,
    // Increments after each expense is saved; pages showing expenses refetch when it changes.
    expensesVersion: number,
};

const AddExpenseContext = createContext<AddExpenseContextValue>({
    openAddExpense: () => { },
    expensesVersion: 0,
});

export const useAddExpense = () => useContext(AddExpenseContext);

// Routes where adding makes no sense (signed out).
const isAuthRoute = (pathname: string) => pathname.startsWith("/auth");

// App-wide Add Expense: one floating button and one drawer, shown on every signed-in page.
export default function AddExpenseProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [expensesVersion, setExpensesVersion] = useState(0);

    const openAddExpense = useCallback(() => setOpen(true), []);
    const value = useMemo(() => ({ openAddExpense, expensesVersion }), [openAddExpense, expensesVersion]);

    const onFinish = (expense: Expense) => {
        createExpenses(expense)
            .then(() => {
                setOpen(false);
                setExpensesVersion(v => v + 1);
            })
            .catch(console.error);
    };

    return (
        <AddExpenseContext.Provider value={value}>
            {children}

            {!isAuthRoute(router.pathname) && (
                // Round "+" on phones (thumb reach, clear of the home indicator); labelled pill from `sm`.
                <Button
                    onClick={openAddExpense}
                    aria-label="Add expense"
                    className="fixed z-20 h-14 w-14 gap-2 rounded-full p-0 shadow-lg bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] sm:h-12 sm:w-auto sm:px-5 [&_svg]:size-6 sm:[&_svg]:size-5"
                >
                    <Plus aria-hidden="true" />
                    <span className="hidden text-sm font-semibold sm:inline">Add expense</span>
                </Button>
            )}

            {open && (
                <AddExpenseDrawer
                    openDrawer={open}
                    toggleDrawer={() => setOpen(o => !o)}
                    onFinish={onFinish}
                />
            )}
        </AddExpenseContext.Provider>
    );
}
