import React from "react";

type Props = {
    children: React.ReactNode,
    title: string,
    leading?: React.ReactNode,
}

export default function AppLayout(props: Props) {
    const { children, title, leading } = props
    return (
        <div className="">
            <h1 className="sr-only">{title}</h1>
            {leading && (
                <div className="sticky top-24 z-10 mb-3 flex items-center px-2">
                    {leading}
                </div>
            )}
            {children}
        </div>
    );
}
