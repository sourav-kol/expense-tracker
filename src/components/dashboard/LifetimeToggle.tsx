import Switch from "@/src/components/ui/Switch";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    checked: boolean,
    onCheckedChange: (checked: boolean) => void,
    className?: string,
}

export default function LifetimeToggle({ checked, onCheckedChange, className }: Props) {
    const { captions } = useCaptions();
    return (
        <div className={`flex min-h-[56px] items-center justify-between gap-3 rounded-xl bg-white py-1.5 pl-4 pr-2 shadow-sm ${className ?? ""}`}>
            <div className="min-w-0">
                <span id="lifetime-toggle-label" className="block text-sm font-medium text-gray-900">{captions.dashboard.lifetimeLabel}</span>
                <span id="lifetime-toggle-hint" className="block text-xs text-gray-500">
                    {checked ? captions.dashboard.lifetimeHintOn : captions.dashboard.lifetimeHintOff}
                </span>
            </div>
            <Switch
                checked={checked}
                onCheckedChange={onCheckedChange}
                aria-label={captions.dashboard.lifetimeLabel}
                aria-describedby="lifetime-toggle-hint"
            />
        </div>
    );
}
