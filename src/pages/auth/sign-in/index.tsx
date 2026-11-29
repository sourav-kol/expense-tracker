import React, { useEffect, useState } from 'react';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/src/components/ui/Form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler, SubmitErrorHandler } from "react-hook-form";
import { Input } from "@/src/components/ui/Input";
import { z } from "zod";
import { SignIn } from "@/src/types";
import { Button } from "@/src/components/ui/Button";
import { signIn } from "@/src/service/auth.service";
import AuthLayout from '@/src/components/auth/Layout';
import { useRouter } from 'next/router';

import AppLayout from "@/src/layout/CommonLayout";

const formSchema = z.object({
    code: z.string().min(3, {
        message: "code cannot be empty",
    })
});

export default function SignInPage() {
    const router = useRouter();

    const form = useForm<SignIn>({
        resolver: zodResolver(formSchema)
    });
    const [submitDisabled, setSubmitDisabled] = useState<boolean>(false);
    const onFinish = (data: SignIn) => {
        //make api call
        signIn(data).then((res: string) => {
            if (res) {
                localStorage.setItem('token', res);
                router.push('/dashboard');
            } else {
                setSubmitDisabled(false);
                //todo: show error message in toaster
            }
        }).catch((err: any) => {
            // invalid PIN (401) or server error: let the user retry
            setSubmitDisabled(false);
            console.error(err);
        });
    }
    const onSubmit: SubmitHandler<SignIn> = (data) => {
        setSubmitDisabled(true);
        onFinish(data);
    };
    const onError: SubmitErrorHandler<SignIn> = (error) => {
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
        <AppLayout title="Sign In">
            <AuthLayout>
                <Form {...form}>
                    <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Enter PIN</FormLabel>
                                <FormControl>
                                    <Input placeholder="Enter your pin" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={submitDisabled} className="mt-4 w-full" onClick={onHandleSubmit}>
                        Sign In
                    </Button>
                </Form>
            </AuthLayout>
        </AppLayout>
    );
}