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

    const isActive: boolean = router.pathname.toLocaleLowerCase() == Item.Key;
    return <>
        <Link href={Item.Key} key={Item.Key} className={`text-sm font-medium ${isActive ? "text-teal-400 hover:text-teal-400" : "text-white hover:text-teal-400"}`}>{Item.Label}</Link>
    </>;
}

export default NavigationItems;