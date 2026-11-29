import React, { useEffect, useState } from 'react';
import type { AppProps } from 'next/app'
import { DM_Sans, Source_Serif_4 } from 'next/font/google';
import NavigationBar from '@/src/components/navigation/NavigationBar';
import { Nav } from '@/src/constants/appConstants';
import AddExpenseProvider from '@/src/components/expense/AddExpenseProvider';

import '../public/global.css';

// UI text: DM Sans. Headings: Source Serif 4. Self-hosted by next/font at build time.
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
        <>
        {/* On :root (not the wrapper div) so portalled UI like the drawer gets the fonts too. */}
        <style jsx global>{`
            :root {
                --font-sans: ${sans.style.fontFamily};
                --font-serif: ${serif.style.fontFamily};
            }
        `}</style>
        <AddExpenseProvider>
            <div className="min-h-screen flex flex-col bg-gray-200">
                <div className={`z-10 fixed w-full h-24 ${isScrolled ? 'bg-gray-200' : ''}`}>
                    <NavigationBar NavItem={Nav()} />
                </div>
                {/* bottom padding keeps the last content clear of the floating Add expense button */}
                <main className="flex-grow w-full sm:w-4/5 container mx-auto mt-24 p-2 pb-28">
                    <Component {...pageProps} />
                </main>
            </div>
        </AddExpenseProvider>
        </>
    )
}
