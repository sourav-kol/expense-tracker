// todo:  https://ui.shadcn.com/docs/components/navigation-menu
import { NavItems } from '@/src/types';
import NavigationItem from "./NavigationItems";

type Props = {
    NavItem: NavItems
}

function NavigationBar(props: Props) {
    const { NavItem } = props;
    return (
        <div className="fixed top-12 left-1/2 w-4/5 h-10 bg-gray-800 transform -translate-x-1/2 -translate-y-1/2 shadow-lg rounded-lg p-2">
            <div className="flex h-full justify-center items-center space-x-5">
                {
                    NavItem.Items.map((item) => {
                        return <NavigationItem key={item.Key} Item={item}></NavigationItem>
                    })
                }
            </div>
        </div>
    );
}

export default NavigationBar;
