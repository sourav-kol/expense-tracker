import { Budget } from "@/src/types";
import { Button } from "@/src/components/ui/Button";
import { BudgetState, getBudgetStatus } from "@/src/helper/budgetHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { formatLastDay, formatShortDay } from "@/src/helper/dateTimeHelper";

type Props = {
    periodLabel: string,
    rangeStart: Date,
    rangeEnd: Date,
    spent: number,
    budget: Budget | null,
    isCurrentCycle: boolean,
    onSetBudget: () => void,
}

const TONES: Record<BudgetState, { label: string, bar: string, pillBg: string, pillText: string }> = {
    ok: { label: "On track", bar: "#0D9488", pillBg: "#CCFBF1", pillText: "#115E59" },
    near: { label: "Close to limit", bar: "#D97706", pillBg: "#FEF3C7", pillText: "#92400E" },
    over: { label: "Over budget", bar: "#DC2626", pillBg: "#FEE2E2", pillText: "#991B1B" },
};

export default function BudgetCard({ periodLabel, rangeStart, rangeEnd, spent, budget, isCurrentCycle, onSetBudget }: Props) {
    return (
        <section className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5" aria-label={`${periodLabel} budget`} aria-live="polite">
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-semibold">Monthly budget</h2>
                {budget && isCurrentCycle && (
                    <button
                        type="button"
                        onClick={onSetBudget}
                        className="-my-3 -mr-2 min-h-[44px] rounded-md px-2 text-sm font-semibold text-crimson hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Edit
                    </button>
                )}
            </div>

            {budget ? (
                <BudgetProgress spent={spent} budget={budget} rangeEnd={rangeEnd} isCurrentCycle={isCurrentCycle} />
            ) : isCurrentCycle ? (
                <div className="grid gap-3">
                    <p className="text-sm text-gray-600">
                        No budget set for {formatShortDay(rangeStart)} – {formatLastDay(rangeEnd)}
                    </p>
                    <Button className="h-11 justify-self-start px-5" onClick={onSetBudget}>Set budget</Button>
                </div>
            ) : (
                <p className="text-sm text-gray-600">No budget was set for this cycle.</p>
            )}
        </section>
    );
}

function BudgetProgress({ spent, budget, rangeEnd, isCurrentCycle }: { spent: number, budget: Budget, rangeEnd: Date, isCurrentCycle: boolean }) {
    const status = getBudgetStatus(spent, budget.amount);
    const tone = TONES[status.state];
    const percentUsed = Math.round(status.percent);
    const barWidth = Math.min(100, Math.max(0, status.percent));
    const headline = status.state === "over"
        ? `${formatCurrency(status.overBy)} over`
        : `${formatCurrency(status.remaining)} left`;

    return (
        <>
            <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[28px] font-bold leading-8 tracking-tight tabular-nums text-gray-950">{headline}</span>
                <span className="text-sm text-gray-500 tabular-nums">of {formatCurrency(budget.amount)}</span>
            </div>
            <div
                className="h-3 overflow-hidden rounded-md bg-[#F3F4F6]"
                role="progressbar"
                aria-label="Budget used"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(barWidth)}
            >
                <div className="h-full rounded-md transition-[width] duration-500" style={{ width: `${barWidth}%`, background: tone.bar }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums" style={{ background: tone.pillBg, color: tone.pillText }}>
                    {tone.label} · {percentUsed}% used
                </span>
                {isCurrentCycle && <span className="text-xs text-gray-500">Cycle ends {formatLastDay(rangeEnd)}</span>}
            </div>
        </>
    );
}
