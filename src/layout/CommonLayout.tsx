import React from "react";

type Props = {
    children: React.ReactNode,
    title: string,
    // Optional control shown at the left of the title row, e.g. a back button.
    leading?: React.ReactNode,
}

export default function AppLayout(props: Props) {
    const { children, title, leading } = props
    return (
        <div className="">
            <div className="sticky top-24 z-10 mb-4 flex items-center justify-center">
                {leading && <div className="absolute left-2 top-1/2 -translate-y-1/2">{leading}</div>}
                <h1 className="font-serif text-center text-3xl font-semibold">
                    {title}
                </h1>
            </div>
            {children}
        </div>
    );
}
