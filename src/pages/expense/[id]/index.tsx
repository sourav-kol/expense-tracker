'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import { ChevronLeft } from "lucide-react";
import AppLayout from "@/src/layout/CommonLayout";
import { Expense } from "@/src/types";
import { getExpenseById } from "@/src/service/expense.service";
import { formatLongDay, formatTime } from "@/src/helper/dateTimeHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import CategoryTag from "@/src/components/expense/CategoryTag";

type LoadState = "loading" | "ready" | "missing";

function ExpenseDetails() {
    const router = useRouter();
    const { id } = router.query;
    const [expense, setExpense] = useState<Expense | undefined>();
    const [state, setState] = useState<LoadState>("loading");

    useEffect(() => {
        if (!id) {
            return;
        }
        setState("loading");
        getExpenseById(id as string)
            .then(res => {
                setExpense(res);
                setState(res ? "ready" : "missing");
            })
            .catch(err => {
                console.error(err);
                setState("missing");
            });
    }, [id]);

    // Back to the previous page, or to the list when this page was opened directly (no history).
    const handleBack = () => {
        if (window.history.length > 1) {
            router.back();
        } else {
            router.push("/expense");
        }
    };

    const backButton = (
        <button
            type="button"
            onClick={handleBack}
            aria-label="Back to expenses"
            className="grid h-10 w-10 place-items-center rounded-full border border-gray-300 bg-white text-gray-800 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
    );

    return (
        <AppLayout title="Expense" leading={backButton}>
            <div className="mx-auto w-full max-w-md px-2 pb-8">
                {state === "loading" && (
                    <div className="rounded-2xl bg-white px-6 py-16 text-center text-sm text-gray-500 shadow-sm">Loading expense…</div>
                )}
                {state === "missing" && (
                    <div className="rounded-2xl bg-white px-6 py-16 text-center text-sm text-gray-500 shadow-sm">
                        This expense couldn&apos;t be found. It may have been removed.
                    </div>
                )}
                {state === "ready" && expense && <Receipt expense={expense} />}
            </div>
        </AppLayout>
    );
}

// Receipt-style card: category, title and amount up top, a torn-edge divider, then the details and notes.
function Receipt({ expense }: { expense: Expense }) {
    const notes = expense.description?.trim();

    return (
        <article className="overflow-hidden rounded-2xl bg-white shadow-sm" aria-label={`${expense.title}, ${formatCurrency(Number(expense.amount))}`}>
            <div className="grid justify-items-center gap-1.5 px-5 pb-2 pt-6 text-center">
                <CategoryTag category={expense.category} variant="chip" />
                <h2 className="font-serif text-xl font-semibold text-gray-900 [text-wrap:balance]">{expense.title}</h2>
                <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums text-gray-900">{formatCurrency(Number(expense.amount))}</p>
                <p className="text-xs text-gray-500">{formatLongDay(expense.createdDate)}</p>
            </div>

            {/* torn-edge divider: dashed line with notches cut in the page background colour */}
            <div className="relative my-3 h-5" aria-hidden="true">
                <div className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-gray-200" />
                <div className="absolute -left-2.5 top-0 h-5 w-5 rounded-full bg-gray-200" />
                <div className="absolute -right-2.5 top-0 h-5 w-5 rounded-full bg-gray-200" />
            </div>

            <dl className="divide-y divide-gray-100 text-sm">
                <div className="flex justify-between gap-4 px-5 py-3">
                    <dt className="text-gray-500">Category</dt>
                    <dd className="font-medium text-gray-900"><CategoryTag category={expense.category} /></dd>
                </div>
                <div className="flex justify-between gap-4 px-5 py-3">
                    <dt className="text-gray-500">Date</dt>
                    <dd className="font-medium text-gray-900">{formatLongDay(expense.createdDate)}</dd>
                </div>
                <div className="flex justify-between gap-4 px-5 py-3">
                    <dt className="text-gray-500">Time added</dt>
                    <dd className="font-medium tabular-nums text-gray-900">{formatTime(expense.createdDate)}</dd>
                </div>
            </dl>

            <div className="grid gap-1 border-t border-gray-100 px-5 py-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Notes</h3>
                {notes
                    ? <p className="whitespace-pre-line text-sm text-gray-900">{notes}</p>
                    : <p className="text-sm italic text-gray-500">No notes</p>}
            </div>
        </article>
    );
}

export default ExpenseDetails;
