import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Budget, DonutChartData } from "@/src/types";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/Button";
import { CategoryDot } from "@/src/components/expense/CategoryTag";
import { BudgetState, BudgetStatus } from "@/src/helper/budgetHelper";
import { CategoryBudgetRow, CategoryBudgetView, getCategoryBudgetView } from "@/src/helper/categoryBudgetHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { formatLastDay, formatShortDay } from "@/src/helper/dateTimeHelper";
import { CaptionSelector } from "@/src/constants/captions";
import { CAPTION_SLOT, splitAtSlot, formatCaption } from "@/src/context/CaptionsContext";
import { useCaptions } from "@/src/hooks/useCaptions";

type Props = {
    periodLabel: string,
    rangeStart: Date,
    rangeEnd: Date,
    budget: Budget | null,
    spentByCategory: DonutChartData[],
    isCurrentCycle: boolean,
    onSetBudget: () => void,
}

const TONES: Record<BudgetState, { selectLabel: CaptionSelector, bar: string, pillBg: string, pillText: string }> = {
    ok: { selectLabel: c => c.budget.statusOnTrack, bar: "#0D9488", pillBg: "#CCFBF1", pillText: "#115E59" },
    near: { selectLabel: c => c.budget.statusNearLimit, bar: "#D97706", pillBg: "#FEF3C7", pillText: "#92400E" },
    over: { selectLabel: c => c.budget.statusOver, bar: "#DC2626", pillBg: "#FEE2E2", pillText: "#991B1B" },
};

const barWidth = (status: BudgetStatus) => Math.min(100, Math.max(0, status.percent));

export default function BudgetCard({ periodLabel, rangeStart, rangeEnd, budget, spentByCategory, isCurrentCycle, onSetBudget }: Props) {
    const { captions } = useCaptions();
    const hasBudget = Boolean(budget?.items?.length);

    return (
        <section className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5" aria-label={formatCaption(captions.budget.regionAria, { period: periodLabel })} aria-live="polite">
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-semibold">{captions.budget.title}</h2>
                {hasBudget && isCurrentCycle && (
                    <button
                        type="button"
                        onClick={onSetBudget}
                        className="-my-3 -mr-2 min-h-[44px] rounded-md px-2 text-sm font-semibold text-crimson hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {captions.budget.editBudgets}
                    </button>
                )}
            </div>

            {hasBudget ? (
                <BudgetDetails
                    view={getCategoryBudgetView(budget!.items, spentByCategory)}
                    rangeEnd={rangeEnd}
                    isCurrentCycle={isCurrentCycle}
                />
            ) : isCurrentCycle ? (
                <div className="grid gap-3">
                    <p className="text-sm text-gray-600">
                        {formatCaption(captions.budget.noBudgetCurrent, { range: `${formatShortDay(rangeStart)} – ${formatLastDay(rangeEnd)}` })}
                    </p>
                    <Button className="h-11 justify-self-start px-5" onClick={onSetBudget}>{captions.budget.setBudgets}</Button>
                </div>
            ) : (
                <p className="text-sm text-gray-600">{captions.budget.noBudgetPast}</p>
            )}
        </section>
    );
}

function BudgetDetails({ view, rangeEnd, isCurrentCycle }: { view: CategoryBudgetView, rangeEnd: Date, isCurrentCycle: boolean }) {
    const { captions } = useCaptions();
    const [expanded, setExpanded] = useState(false);
    const { overall } = view;
    const tone = TONES[overall.state];
    const headline = overall.state === "over"
        ? formatCaption(captions.budget.amountOver, { amount: formatCurrency(overall.overBy) })
        : formatCaption(captions.budget.amountLeft, { amount: formatCurrency(overall.remaining) });
    const Chevron = expanded ? ChevronUp : ChevronDown;

    return (
        <>
            <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[28px] font-bold leading-8 tracking-tight tabular-nums text-gray-950">{headline}</span>
                <span className="text-sm text-gray-500 tabular-nums">{formatCaption(captions.budget.ofTotal, { amount: formatCurrency(view.totalBudget) })}</span>
            </div>
            <div
                className="h-3 overflow-hidden rounded-md bg-[#F3F4F6]"
                role="progressbar"
                aria-label={captions.budget.usedAria}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(barWidth(overall))}
            >
                <div className="h-full rounded-md transition-[width] duration-500" style={{ width: `${barWidth(overall)}%`, background: tone.bar }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums" style={{ background: tone.pillBg, color: tone.pillText }}>
                    {formatCaption(captions.budget.statusPill, { status: tone.selectLabel(captions), percent: Math.round(overall.percent) })}
                </span>
                {isCurrentCycle && <span className="text-xs text-gray-500">{formatCaption(captions.budget.cycleEnds, { date: formatLastDay(rangeEnd) })}</span>}
            </div>

            <div className="mt-1 border-t border-gray-100" />

            <button
                type="button"
                aria-expanded={expanded}
                aria-controls="budget-category-list"
                onClick={() => setExpanded(open => !open)}
                className="-my-1 flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {formatCaption(expanded ? captions.budget.byCategorySorted : captions.budget.byCategory, { count: view.rows.length + view.unbudgetedRows.length })}
                    </span>
                    {!expanded && view.overCount > 0 && <CountPill state="over" text={formatCaption(captions.budget.overCountPill, { count: view.overCount })} />}
                    {!expanded && view.nearCount > 0 && <CountPill state="near" text={formatCaption(captions.budget.nearCountPill, { count: view.nearCount })} />}
                </span>
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-crimson">
                    {formatCaption(captions.budget.categoryToggle, { action: (expanded ? captions.common.hide : captions.common.show) })}
                    <Chevron className="h-4 w-4" aria-hidden="true" />
                </span>
            </button>

            {expanded && (
                <ul id="budget-category-list" className="grid gap-3.5">
                    {view.rows.map(row => <CategoryRow key={row.category} row={row} />)}
                    {view.unbudgetedRows.map(row => <UnbudgetedRow key={row.category} category={row.category} spent={row.spent} />)}
                </ul>
            )}

            {view.unbudgeted.total > 0 && <UnbudgetedNote total={view.unbudgeted.total} categories={view.unbudgeted.categories} />}
        </>
    );
}

function CountPill({ state, text }: { state: BudgetState, text: string }) {
    const tone = TONES[state];
    return (
        <span className="rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums" style={{ background: tone.pillBg, color: tone.pillText }}>
            {text}
        </span>
    );
}

function CategoryRow({ row }: { row: CategoryBudgetRow }) {
    const { captions, categoryName } = useCaptions();
    const { status } = row;
    const tone = TONES[status.state];
    const isOver = status.state === "over";
    const name = categoryName(row.category);
    const [beforeSpent, afterSpent] = splitAtSlot(formatCaption(captions.budget.spentOfBudget, { spent: CAPTION_SLOT, budget: formatCurrency(row.budget) }));

    return (
        <li className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                    <CategoryDot category={row.category} className="h-3 w-3 rounded-[3px]" />
                    <span className="truncate font-medium text-gray-900">{name}</span>
                </span>
                <span className={cn("shrink-0 tabular-nums", isOver ? "text-red-700" : "text-gray-500")}>
                    {beforeSpent}
                    <span className={cn("font-semibold", isOver ? "text-red-700" : "text-gray-900")}>{formatCurrency(row.spent)}</span>
                    {afterSpent}
                </span>
            </div>
            <div
                className="h-1.5 overflow-hidden rounded-full bg-[#F3F4F6]"
                role="progressbar"
                aria-label={formatCaption(captions.budget.categoryUsedAria, { category: name })}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(barWidth(status))}
            >
                <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${barWidth(status)}%`, background: tone.bar }} />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs tabular-nums">
                <span className="text-gray-500">{formatCaption(captions.budget.percentUsed, { percent: Math.round(status.percent) })}</span>
                {isOver ? (
                    <span className="font-semibold text-red-700">{formatCaption(captions.budget.amountOver, { amount: formatCurrency(status.overBy) })}</span>
                ) : (
                    <span className={status.state === "near" ? "font-semibold" : "text-gray-500"} style={status.state === "near" ? { color: tone.pillText } : undefined}>
                        {formatCaption(captions.budget.amountLeft, { amount: formatCurrency(status.remaining) })}
                    </span>
                )}
            </div>
        </li>
    );
}

function UnbudgetedRow({ category, spent }: { category: string, spent: number }) {
    const { captions, categoryName } = useCaptions();
    const name = categoryName(category);
    const isOver = spent > 0;

    return (
        <li className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                    <CategoryDot category={category} className="h-3 w-3 rounded-[3px]" />
                    <span className="truncate font-medium text-gray-900">{name}</span>
                </span>
                <span className={cn("shrink-0 font-semibold tabular-nums", isOver ? "text-red-700" : "text-gray-900")}>
                    {formatCaption(captions.budget.amountSpent, { amount: formatCurrency(spent) })}
                </span>
            </div>
            {isOver && (
                <div
                    className="h-1.5 overflow-hidden rounded-full bg-[#F3F4F6]"
                    role="progressbar"
                    aria-label={formatCaption(captions.budget.categoryUsedAria, { category: name })}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={100}
                >
                    <div className="h-full w-full rounded-full" style={{ background: TONES.over.bar }} />
                </div>
            )}
            <div className="flex items-center justify-between gap-3 text-xs tabular-nums">
                <span className="text-gray-500">{captions.budget.noBudgetRow}</span>
                {isOver && (
                    <span className="font-semibold text-red-700">{formatCaption(captions.budget.amountOver, { amount: formatCurrency(spent) })}</span>
                )}
            </div>
        </li>
    );
}

function UnbudgetedNote({ total, categories }: { total: number, categories: string[] }) {
    const { captions, categoryName } = useCaptions();
    const [before, after] = splitAtSlot(formatCaption(captions.budget.unbudgetedNote, {
        count: categories.length,
        amount: CAPTION_SLOT,
        names: categories.map(categoryName).join(", "),
    }));

    return (
        <p className="rounded-xl bg-gray-100 px-3 py-2.5 text-xs leading-5 text-gray-600">
            {before}<span className="font-semibold tabular-nums text-gray-800">{formatCurrency(total)}</span>{after}
        </p>
    );
}
