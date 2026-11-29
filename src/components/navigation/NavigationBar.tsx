import { NavItem } from '@/src/types';
import NavigationItem from "./NavigationItem";

type Props = {
    items: NavItem[]
}

function NavigationBar({ items }: Props) {
    return (
        <div className="fixed top-12 left-1/2 w-4/5 h-10 bg-gray-800 transform -translate-x-1/2 -translate-y-1/2 shadow-lg rounded-lg p-2">
            <div className="flex h-full justify-center items-center space-x-5">
                {items.map(item => <NavigationItem key={item.href} item={item} />)}
            </div>
        </div>
    );
}

export default NavigationBar;
