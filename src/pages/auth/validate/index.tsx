import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Button } from '@/src/components/ui/Button';
import AppLayout from '@/src/layout/AppLayout';
import { Card } from '@/src/components/ui/Card';
import AuthLayout from '@/src/components/auth/Layout';
import { ValidateToken } from '@/src/service/auth.service';
import { useCaptions } from '@/src/hooks/useCaptions';
import { TOKEN_STORAGE_KEY } from '@/src/constants/appConstants';

const MagicLinkValidation = () => {
    const router = useRouter();
    const { captions } = useCaptions();
    const [isValidating, setIsValidating] = useState(true);
    const [isValid, setIsValid] = useState(false);

    useEffect(() => {
        if (!router.isReady) {
            return;
        }

        const { token } = router.query;
        if (!token) {
            setIsValid(false);
            setIsValidating(false);
            return;
        }

        ValidateToken(token as string).then(() => {
            setIsValid(true);
            localStorage.setItem(TOKEN_STORAGE_KEY, token as string);
        }).catch(() => {
            setIsValid(false);
        }).finally(() => {
            setIsValidating(false);
        });
    }, [router.isReady, router.query]);

    return (
        <AppLayout title={captions.auth.verifyTitle}>
            <AuthLayout>
                {isValidating ? (
                    <Card className="border-none shadow-none flex items-center justify-center">
                        <p className="text-center text-[25px] font-semibold text-brand">
                            {captions.auth.verifyChecking}
                        </p>
                    </Card>
                ) : isValid ? (
                    <Card className="border-none shadow-none flex flex-col items-center justify-center">
                        <p className="text-center text-[25px] font-semibold text-brand">{captions.auth.verifySuccess}</p>
                        <Button className="mt-4" onClick={() => router.push('/dashboard')}>{captions.auth.openDashboard}</Button>
                    </Card>
                ) : (
                    <Card className="border-none shadow-none flex flex-col items-center justify-center">
                        <p role="alert" className="text-center text-sm text-red-600">{captions.auth.verifyInvalidError}</p>
                        <Button className="mt-4" onClick={() => router.push('/auth/sign-in')}>{captions.auth.backToSignIn}</Button>
                    </Card>
                )}
            </AuthLayout>
        </AppLayout>
    );
};

export default MagicLinkValidation;
