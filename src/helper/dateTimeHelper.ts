export const formattedDate = (date:string) => {
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(date));
}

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
