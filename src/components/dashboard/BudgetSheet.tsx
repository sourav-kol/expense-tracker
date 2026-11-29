import { useState } from "react";
import { X } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Budget } from "@/src/types";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/src/components/ui/Drawer";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/src/components/ui/Form";
import { Button } from "@/src/components/ui/Button";
import { BILLING_CONFIG } from "@/src/helper/billingHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { formatDateRange, formatShortDay } from "@/src/helper/dateTimeHelper";
import { cn } from "@/src/lib/utils";

const MAX_BUDGET_AMOUNT = 1_000_000_000;

const formSchema = z.object({
    amount: z.string()
        .trim()
        .min(1, { message: "Enter a budget amount" })
        .refine(value => /^\d+(\.\d{1,2})?$/.test(value), { message: "Enter a number, like 12000" })
        .refine(value => Number(value) > 0, { message: "The budget must be more than ₹0" })
        .refine(value => Number(value) <= MAX_BUDGET_AMOUNT, { message: `The budget can be at most ${formatCurrency(MAX_BUDGET_AMOUNT)}` }),
});

type FormValues = z.infer<typeof formSchema>;

type Props = {
    open: boolean,
    onClose: () => void,
    rangeStart: Date,
    rangeEnd: Date,
    budget: Budget | null,
    previous: Budget | null,
    lastCycleKey: string,
    lastCycleSpent: number | null,
    onSave: (amount: number) => Promise<void>,
}

const saveErrorMessage = (err: any) => {
    const data = err?.response?.data;
    return typeof data === "string" && data ? data : "Couldn't save the budget. Check your connection and try again.";
};

export default function BudgetSheet({ open, onClose, rangeStart, rangeEnd, budget, previous, lastCycleKey, lastCycleSpent, onSave }: Props) {
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: { amount: String(budget?.amount ?? BILLING_CONFIG.defaultBudgetAmount) },
    });

    const submit = form.handleSubmit(async ({ amount }) => {
        setSaving(true);
        setSaveError(null);
        try {
            await onSave(Number(amount));
        } catch (err) {
            setSaveError(saveErrorMessage(err));
        } finally {
            setSaving(false);
        }
    });

    const previousIsLastCycle = previous && previous.periodKey === lastCycleKey;

    return (
        <Drawer open={open} direction="bottom" onOpenChange={(next) => { if (!next && !saving) onClose(); }}>
            <DrawerContent className="inset-x-0 inset-y-auto bottom-0 h-auto max-h-[92vh] rounded-b-none rounded-t-2xl border-0 bg-white sm:mx-auto sm:max-w-lg">
                <form onSubmit={submit} noValidate className="flex flex-col overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
                    <div className="h-1 w-10 self-center rounded-full bg-gray-300" aria-hidden="true" />

                    <div className="mt-3 flex items-center justify-between gap-3">
                        <DrawerTitle className="font-serif text-2xl font-semibold leading-tight text-crimson">
                            {budget ? "Edit monthly budget" : "Set monthly budget"}
                        </DrawerTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            aria-label="Close"
                            className="-mr-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-gray-500 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>
                    <DrawerDescription className="mt-0.5 text-sm text-gray-500">
                        For this billing cycle: {formatDateRange(rangeStart, rangeEnd)}
                    </DrawerDescription>

                    <Form {...form}>
                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field, fieldState }) => (
                                <FormItem className="mt-5 space-y-2">
                                    <FormLabel className="text-sm font-medium text-gray-950">Budget amount</FormLabel>
                                    <div
                                        className={cn(
                                            "flex h-14 items-center gap-2 rounded-md border-2 bg-white px-3 focus-within:border-[#115E59]",
                                            fieldState.error ? "border-red-600" : "border-gray-300"
                                        )}
                                    >
                                        <span className="text-2xl font-semibold text-gray-500" aria-hidden="true">₹</span>
                                        <FormControl>
                                            <input
                                                type="text"
                                                inputMode="decimal"
                                                autoComplete="off"
                                                className="min-w-0 flex-1 border-0 bg-transparent text-2xl font-bold tabular-nums text-gray-950 outline-none"
                                                {...field}
                                            />
                                        </FormControl>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </Form>

                    {previous && (
                        <p className="mt-2 text-[13px] text-gray-500">
                            {previousIsLastCycle && lastCycleSpent !== null
                                ? `You spent ${formatCurrency(lastCycleSpent)} in the last cycle (budget was ${formatCurrency(previous.amount)}).`
                                : `Most recent budget: ${formatCurrency(previous.amount)} for the cycle starting ${formatShortDay(previous.startDate)}.`}
                        </p>
                    )}

                    <p className="mt-4 rounded-lg bg-gray-100 p-3 text-[13px] leading-relaxed text-gray-800">
                        Each cycle has its own budget. You will be asked again when the next cycle starts.
                    </p>

                    {saveError && (
                        <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{saveError}</p>
                    )}

                    <Button type="submit" disabled={saving} className="mt-5 h-12 text-base">
                        {saving ? "Saving…" : "Save budget"}
                    </Button>
                    <Button type="button" variant="ghost" disabled={saving} onClick={onClose} className="mt-1 h-12 text-crimson hover:text-crimson">
                        Cancel
                    </Button>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
