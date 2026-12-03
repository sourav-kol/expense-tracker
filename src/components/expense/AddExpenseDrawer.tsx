import { Expense } from "@/src/types";
import {
    Drawer,
    DrawerContent,
    DrawerHeader
} from "@/src/components/ui/Drawer";
import { Button } from "@/src/components/ui/Button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/src/components/ui/Form";
import { Select, SelectContent, SelectItem, SelectValue, SelectTrigger } from "@/src/components/ui/Select"
import { Input } from "@/src/components/ui/Input";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { useMemo, useState } from "react";
import { CATEGORY_KEYS } from "@/src/constants/appConstants";
import { useCaptions } from "@/src/hooks/useCaptions";
import CategoryOption from "@/src/components/expense/CategoryOption";
import { useCycleBudgetStatus } from "@/src/hooks/useCycleBudgetStatus";

type Props = {
    open: boolean,
    onSubmit: (expense: Expense) => Promise<void>,
    onClose: () => void
}

function AddExpenseDrawer({ open, onSubmit, onClose }: Props) {
    const { captions, categoryName } = useCaptions();
    const statuses = useCycleBudgetStatus();

    const formSchema = useMemo(() => z.object({
        _id: z.string().optional(),
        title: z.string().min(2, {
            message: captions.addExpense.titleError,
        }),
        category: z.string(),
        amount: z.string().min(1, {
            message: captions.addExpense.amountError,
        }),
        description: z.string().max(500, {
            message: captions.addExpense.notesError,
        }).optional()
    }), [captions]);

    const form = useForm<Expense>({
        resolver: zodResolver(formSchema),
        defaultValues: { category: CATEGORY_KEYS[0] },
    });

    const [saving, setSaving] = useState<boolean>(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const submitExpense: SubmitHandler<Expense> = async (data) => {
        setSaving(true);
        setSaveError(null);
        try {
            await onSubmit(data);
        } catch (err) {
            console.error(err);
            setSaveError(captions.addExpense.saveFailedError);
        } finally {
            setSaving(false);
        }
    };

    return (
        <>

            <Drawer open={open} direction="right">
                <DrawerContent className="w-full md:w-1/2 h-full">
                    <div className="p-4">
                        <DrawerHeader>
                            <h3 className="font-serif text-2xl font-semibold mb-4 text-brand">{captions.common.addExpense}</h3>
                        </DrawerHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(submitExpense)} noValidate>
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{captions.common.fieldTitle}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={captions.addExpense.titlePlaceholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{captions.common.fieldCategory}</FormLabel>
                                            <Select required={true} value={field.value} onValueChange={field.onChange}>
                                                <FormControl>
                                                    <SelectTrigger className="w-full gap-2 [&>span]:min-w-0 [&>span]:flex-1">
                                                        <SelectValue placeholder={captions.addExpense.categoryPlaceholder}>
                                                            {field.value && <CategoryOption category={field.value} status={statuses?.[field.value]} hasBudget={statuses !== null} />}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-white">
                                                    {CATEGORY_KEYS.map(value => (
                                                        <SelectItem key={value} className="w-full [&>span:last-child]:min-w-0 [&>span:last-child]:flex-1" value={value} textValue={categoryName(value)}>
                                                            <CategoryOption category={value} status={statuses?.[value]} hasBudget={statuses !== null} />
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{captions.common.fieldAmount}</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder={captions.addExpense.amountPlaceholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{captions.common.fieldNotes} <span className="font-normal text-gray-500">{captions.addExpense.optionalHint}</span></FormLabel>
                                            <FormControl>
                                                <textarea
                                                    rows={3}
                                                    placeholder={captions.addExpense.notesPlaceholder}
                                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                                                    {...field}
                                                    value={field.value ?? ""}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                {saveError && (
                                    <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{saveError}</p>
                                )}
                                <div className="flex space-x-2 py-8">
                                    <Button type="submit" disabled={saving}>{captions.addExpense.save}</Button>
                                    <Button type="button" variant="outline" onClick={onClose}>{captions.common.cancel}</Button>
                                </div>
                            </form>
                        </Form>
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
}

export default AddExpenseDrawer;