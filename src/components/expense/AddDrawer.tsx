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
import { useForm, SubmitHandler, SubmitErrorHandler } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_KEYS } from "@/src/constants/appConstants";
import { useCaptions } from "@/src/hooks/useCaptions";
import { CategoryDot } from "@/src/components/expense/CategoryTag";

type Props = {
    openDrawer: boolean,
    onFinish: (e: Expense) => void,
    toggleDrawer: () => void
}

function AddExpenseDrawer(prop: Props) {
    const { openDrawer, onFinish, toggleDrawer } = prop;
    const { captions, categoryName } = useCaptions();

    const formSchema = useMemo(() => z.object({
        _id: z.string().optional(),
        title: z.string().min(2, {
            message: captions.addExpense.titleError,
        }),
        category: z.string().default("1"),
        amount: z.string().min(1, {
            message: captions.addExpense.amountError,
        }),
        description: z.string().max(500, {
            message: captions.addExpense.notesError,
        }).optional()
    }), [captions]);

    const form = useForm<Expense>({
        resolver: zodResolver(formSchema)
    });

    const [submitDisabled, setSubmitDisabled] = useState<boolean>(false);
    const onSubmit: SubmitHandler<Expense> = (data) => {
        setSubmitDisabled(true);
        onFinish(data);
    };
    const onError: SubmitErrorHandler<Expense> = (errors) => {
        setSubmitDisabled(false);
    };

    const onHandleSubmit = () => {
        form.handleSubmit(onSubmit, onError)();
    }

    useEffect(() => {
        setSubmitDisabled(false);

        return () => {
            setSubmitDisabled(true);
            form.reset();
        }
    }, []);

    return (
        <>

            <Drawer open={openDrawer} direction="right">
                <DrawerContent className="w-full md:w-1/2 h-full">
                    <div className="p-4">
                        <DrawerHeader>
                            <h3 className="font-serif text-2xl font-semibold mb-4 text-crimson">{captions.common.addExpense}</h3>
                        </DrawerHeader>
                        <Form {...form}>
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
                                        <Select required={true} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder={captions.addExpense.categoryPlaceholder} />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="bg-white">
                                                {CATEGORY_KEYS.map(value => (
                                                    <SelectItem key={value} className="w-full" value={value}>
                                                        <span className="flex items-center gap-2"><CategoryDot category={value} className="h-3 w-3 rounded-[3px]" />{categoryName(value)}</span>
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
                            <div className="flex space-x-2 py-8">
                                <Button type="submit" disabled={submitDisabled} className="" onClick={onHandleSubmit}>{captions.addExpense.save}</Button>
                                <Button variant="outline" onClick={toggleDrawer}>{captions.common.cancel}</Button>
                            </div>
                        </Form>
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
}

export default AddExpenseDrawer;