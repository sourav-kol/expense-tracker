'use client'

import { NavItem } from "@/src/types";
import Link from 'next/link'
import { useRouter } from "next/router";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    Item: NavItem
}

function NavigationItems(prop: Props) {
    const { Item } = prop;
    const router = useRouter();
    const { captions } = useCaptions();

    const pathname = router.pathname.toLocaleLowerCase();
    const isActive: boolean = pathname === Item.Key || pathname.startsWith(`${Item.Key}/`);
    return <>
        <Link href={Item.Key} key={Item.Key} className={`text-sm font-medium ${isActive ? "text-teal-400 hover:text-teal-400" : "text-white hover:text-teal-400"}`}>{Item.selectLabel(captions)}</Link>
    </>;
}

export default NavigationItems;
