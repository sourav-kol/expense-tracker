export const parseYmd = (ymd: string) => new Date(`${ymd}T00:00:00`);

export const dayAfterYmd = (ymd: string) => {
    const date = parseYmd(ymd);
    date.setDate(date.getDate() + 1);
    return date;
};

const longDate = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" });

export const formatLongDate = (date: Date | string) => longDate.format(new Date(date));

const longDay = new Intl.DateTimeFormat("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeOfDay = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

export const formatLongDay = (date: Date | string) => longDay.format(new Date(date));

export const formatTime = (date: Date | string) => timeOfDay.format(new Date(date));

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const shortDateWithYear = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const formatShortDay = (date: Date | string) => shortDate.format(new Date(date));

export const formatShortDayWithYear = (date: Date | string) => shortDateWithYear.format(new Date(date));

export const formatLastDay = (end: Date | string) => shortDate.format(new Date(new Date(end).getTime() - 1));

export const formatDateRange = (start: Date | string, end: Date | string) => {
    const first = new Date(start);
    const last = new Date(new Date(end).getTime() - 1);
    if (first.toDateString() === last.toDateString()) {
        return shortDateWithYear.format(first);
    }
    const startFormat = first.getFullYear() === last.getFullYear() ? shortDate : shortDateWithYear;
    return `${startFormat.format(first)} – ${shortDateWithYear.format(last)}`;
}
