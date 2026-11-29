import React, { useEffect, useMemo, useState } from 'react';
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
import { useCaptions } from '@/src/hooks/useCaptions';
import { TOKEN_STORAGE_KEY } from '@/src/constants/appConstants';

import AppLayout from "@/src/layout/AppLayout";

export default function SignInPage() {
    const router = useRouter();
    const { captions } = useCaptions();

    const formSchema = useMemo(() => z.object({
        code: z.string().min(3, {
            message: captions.auth.pinError,
        })
    }), [captions]);

    const form = useForm<SignIn>({
        resolver: zodResolver(formSchema)
    });
    const [submitDisabled, setSubmitDisabled] = useState<boolean>(false);
    const [signInError, setSignInError] = useState<string | null>(null);
    const onFinish = (data: SignIn) => {
        signIn(data).then((res: string) => {
            if (res) {
                localStorage.setItem(TOKEN_STORAGE_KEY, res);
                router.push('/dashboard');
            } else {
                setSubmitDisabled(false);
                setSignInError(captions.auth.signInFailedError);
            }
        }).catch((err: any) => {
            setSubmitDisabled(false);
            setSignInError(err?.response?.status === 401 ? captions.auth.wrongPinError : captions.auth.signInFailedError);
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
        setSignInError(null);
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
        <AppLayout title={captions.auth.signIn}>
            <AuthLayout>
                <Form {...form}>
                    <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{captions.auth.pinLabel}</FormLabel>
                                <FormControl>
                                    <Input placeholder={captions.auth.pinPlaceholder} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={submitDisabled} className="mt-4 w-full" onClick={onHandleSubmit}>
                        {captions.auth.signIn}
                    </Button>
                </Form>
                {signInError && (
                    <p role="alert" className="mt-3 text-sm text-red-600">{signInError}</p>
                )}
            </AuthLayout>
        </AppLayout>
    );
}
