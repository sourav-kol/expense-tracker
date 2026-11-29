import { Calendar } from "lucide-react";
import { cn } from "@/src/lib/utils";

type Props = {
    id: string,
    value: string, // "yyyy-mm-dd" or ""
    onChange: (value: string) => void,
    placeholder?: string,
    min?: string,
    max?: string,
    invalid?: boolean,
    className?: string,
}

const displayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

// "2026-11-12" -> "12 Nov 2026", read as a local calendar day.
const formatDay = (value: string) => displayFormat.format(new Date(`${value}T00:00:00`));

// Date field with our own text in place of the browser's "dd-mm-yyyy" mask.
// The native <input type="date"> stays on top (invisible), so taps open the device's own picker
// and keyboard/screen-reader behavior is unchanged; we only draw what it shows.
export default function DateInput({ id, value, onChange, placeholder = "Select date", min, max, invalid, className }: Props) {
    return (
        <div
            className={cn(
                "relative flex h-11 w-full items-center gap-2 rounded-md border border-input bg-white px-3 text-base shadow-sm",
                "focus-within:ring-1 focus-within:ring-ring sm:h-9 sm:text-sm",
                invalid && "border-red-500",
                className
            )}
        >
            <span className={cn("min-w-0 flex-1 truncate", value ? "text-gray-900" : "text-muted-foreground")} aria-hidden="true">
                {value ? formatDay(value) : placeholder}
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
                // Desktop browsers only open the calendar from their icon; open it from anywhere in the field.
                onClick={(e) => {
                    try { e.currentTarget.showPicker?.(); } catch { /* unsupported or not allowed: native behavior */ }
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
        </div>
    );
}
