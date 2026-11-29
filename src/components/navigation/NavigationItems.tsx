'use client'

import { NavItem } from "@/src/types";
import Link from 'next/link'
import { useRouter } from "next/router";

type Props = {
    Item: NavItem
}

function NavigationItems(prop: Props) {
    const { Item } = prop;
    const router = useRouter();

    // Active on the item's page and on its sub-pages (e.g. /expense/[id] highlights Expenses).
    const pathname = router.pathname.toLocaleLowerCase();
    const isActive: boolean = pathname === Item.Key || pathname.startsWith(`${Item.Key}/`);
    return <>
        <Link href={Item.Key} key={Item.Key} className={`text-sm font-medium ${isActive ? "text-teal-400 hover:text-teal-400" : "text-white hover:text-teal-400"}`}>{Item.Label}</Link>
    </>;
}

export default NavigationItems;