import React, { useEffect, useState } from 'react';
import type { AppProps } from 'next/app'
import { DM_Sans, Source_Serif_4 } from 'next/font/google';
import NavigationBar from '@/src/components/navigation/NavigationBar';
import { NAV_ITEMS } from '@/src/constants/appConstants';
import AddExpenseProvider from '@/src/components/expense/AddExpenseProvider';
import { CaptionsProvider } from '@/src/context/CaptionsContext';

import '../public/global.css';

const sans = DM_Sans({ subsets: ['latin'], display: 'swap' });
const serif = Source_Serif_4({ subsets: ['latin'], display: 'swap' });

export default function RootLayout({ Component, pageProps }: AppProps) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <CaptionsProvider>
        <style jsx global>{`
            :root {
                --font-sans: ${sans.style.fontFamily};
                --font-serif: ${serif.style.fontFamily};
            }
        `}</style>
        <AddExpenseProvider>
            <div className="min-h-screen flex flex-col bg-gray-200">
                <div className={`z-10 fixed w-full h-24 ${isScrolled ? 'bg-gray-200' : ''}`}>
                    <NavigationBar items={NAV_ITEMS} />
                </div>
                <main className="flex-grow w-full sm:w-4/5 container mx-auto mt-24 p-2 pb-28">
                    <Component {...pageProps} />
                </main>
            </div>
        </AddExpenseProvider>
        </CaptionsProvider>
    )
}
