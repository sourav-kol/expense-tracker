export const formattedDate = (date:string) => {
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(date));
}

const longDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeOfDay = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

// "Fri, 27 Nov 2026"
export const formatLongDay = (date: Date | string) => longDay.format(new Date(date));

// "9:42 PM"
export const formatTime = (date: Date | string) => timeOfDay.format(new Date(date));

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const shortDateWithYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

// Formats a range whose end is an exclusive boundary (e.g. the next midnight) as
// "Nov 12 – Dec 11, 2026"; the start keeps its year only when the years differ.
export const formatDateRange = (start: Date | string, end: Date | string) => {
    const first = new Date(start);
    const last = new Date(new Date(end).getTime() - 1);
    const startFormat = first.getFullYear() === last.getFullYear() ? shortDate : shortDateWithYear;
    return `${startFormat.format(first)} – ${shortDateWithYear.format(last)}`;
}
