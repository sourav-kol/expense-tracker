import { Calendar } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    id: string,
    value: string,
    onChange: (value: string) => void,
    placeholder?: string,
    min?: string,
    max?: string,
    invalid?: boolean,
    className?: string,
}

const displayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

const formatDay = (value: string) => displayFormat.format(new Date(`${value}T00:00:00`));

export default function DateInput({ id, value, onChange, placeholder, min, max, invalid, className }: Props) {
    const { captions } = useCaptions();
    return (
        <div
            className={cn(
                "relative flex h-11 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-base shadow-sm",
                "focus-within:ring-1 focus-within:ring-ring sm:h-10 sm:text-sm",
                invalid && "border-red-500",
                className
            )}
        >
            <span className={cn("min-w-0 flex-1 truncate", value ? "text-gray-900" : "text-muted-foreground")} aria-hidden="true">
                {value ? formatDay(value) : placeholder ?? captions.common.datePlaceholder}
            </span>
            <Calendar className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
            <input
                id={id}
                type="date"
                value={value}
                min={min}
                max={max}
                aria-invalid={invalid}
                onChange={(e) => onChange(e.target.value)}
                onClick={(e) => {
                    try { e.currentTarget.showPicker?.(); } catch { return; }
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
        </div>
    );
}
