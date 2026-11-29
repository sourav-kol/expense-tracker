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
import { Select, SelectItem, SelectValue, SelectTrigger } from "@/src/components/ui/Select"
import { Input } from "@/src/components/ui/Input";
import { SelectContent } from "@radix-ui/react-select"

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler, SubmitErrorHandler } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { DefaultCategory } from "@/src/constants/appConstants";
import { CategoryDot } from "@/src/components/expense/CategoryTag";

type Props = {
    openDrawer: boolean,
    onFinish: (e: Expense) => void,
    toggleDrawer: () => void
}

const formSchema = z.object({
    _id: z.string().optional(),
    title: z.string().min(2, {
        message: "Title cannot be empty",
    }),
    category: z.string().default("1"),
    amount: z.string().min(1, {
        message: "Amount must be a positive number",
    }),
    description: z.string().max(500, {
        message: "Notes can be up to 500 characters",
    }).optional()
})

function AddExpenseDrawer(prop: Props) {
    const { openDrawer, onFinish, toggleDrawer } = prop;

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
                            <h3 className="font-serif text-2xl font-semibold mb-4 text-crimson">Add Expense</h3>
                        </DrawerHeader>
                        <Form {...form}>
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Title</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter title" {...field} />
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
                                        <FormLabel>Category</FormLabel>
                                        <Select required={true} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select a category" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="w-full bg-white z-50">
                                                {Object.entries(DefaultCategory).map(([value, label]) => (
                                                    <SelectItem key={value} className="w-full" value={value}>
                                                        <span className="flex items-center gap-2"><CategoryDot category={value} />{label}</span>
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
                                        <FormLabel>Amount</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="Enter amount" {...field} />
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
                                        <FormLabel>Notes <span className="font-normal text-gray-500">(optional)</span></FormLabel>
                                        <FormControl>
                                            <textarea
                                                rows={3}
                                                placeholder="e.g. Paid via UPI"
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
                                <Button type="submit" disabled={submitDisabled} className="" onClick={onHandleSubmit}>Submit</Button>
                                <Button variant="outline" onClick={toggleDrawer}>Cancel</Button>
                            </div>
                        </Form>
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
}

export default AddExpenseDrawer;