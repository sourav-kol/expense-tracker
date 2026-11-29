import { NavItem } from "@/src/types";
import Link from 'next/link'
import { useRouter } from "next/router";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    item: NavItem
}

function NavigationItem({ item }: Props) {
    const router = useRouter();
    const { captions } = useCaptions();

    const pathname = router.pathname.toLocaleLowerCase();
    const isActive: boolean = pathname === item.href || pathname.startsWith(`${item.href}/`);
    return <>
        <Link href={item.href} className={`text-sm font-medium ${isActive ? "text-teal-400 hover:text-teal-400" : "text-white hover:text-teal-400"}`}>{item.selectLabel(captions)}</Link>
    </>;
}

export default NavigationItem;
