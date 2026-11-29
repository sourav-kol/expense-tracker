import { cn } from "@/src/lib/utils";

type Props = {
    checked: boolean,
    onCheckedChange: (checked: boolean) => void,
    "aria-label"?: string,
    "aria-describedby"?: string,
    disabled?: boolean,
    className?: string,
}

export default function Switch({ checked, onCheckedChange, disabled, className, ...aria }: Props) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onCheckedChange(!checked)}
            className={cn(
                "group grid h-11 w-14 shrink-0 place-items-center rounded-full focus-visible:outline-none disabled:opacity-50",
                className
            )}
            {...aria}
        >
            <span
                aria-hidden="true"
                className={cn(
                    "relative h-[26px] w-11 rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2",
                    checked ? "bg-[#115E59]" : "bg-[#6B7280]"
                )}
            >
                <span
                    className={cn(
                        "absolute left-0.5 top-0.5 h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform",
                        checked && "translate-x-[18px]"
                    )}
                />
            </span>
        </button>
    );
}
