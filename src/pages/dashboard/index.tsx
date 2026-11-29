import AppLayout from "@/src/layout/CommonLayout";
import { useEffect, useMemo, useState } from "react";
import { getDashboardChartData, getDashboardDetails, getDashboardBarChartData } from "@/src/service/dashboard.service";
import { getBudget, saveBudget } from "@/src/service/budget.service";
import { DonutChartData, BarChartData, BudgetResponse, DashBoardFilter } from "@/src/types";
import { formatDateRange } from "@/src/helper/dateTimeHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { getCategoryName } from "@/src/helper/categoryHelper";
import { CategoryDot } from "@/src/components/expense/CategoryTag";
import {
  DEFAULT_PERIOD, PERIOD_PRESETS, PeriodPresetId,
  getCustomRange, getPeriodKey, getPreviousRange, getTimeseriesRange, isCyclePreset
} from "@/src/helper/periodHelper";
import BudgetCard from "@/src/components/dashboard/BudgetCard";
import BudgetSheet from "@/src/components/dashboard/BudgetSheet";

import { DonutChart } from "@/src/components/dashboard/MonthlyExpenseChart";
import { BarChart } from "@/src/components/dashboard/BarChart";
import PeriodPicker from "@/src/components/dashboard/PeriodPicker";
import { useAddExpense } from "@/src/components/expense/AddExpenseProvider";
import { DateRange, isDateRangeInvalid } from "@/src/components/expense/DateRangeFilter";

type ResolvedPeriod = {
  label: string,
  compareLabel: string,
  range: DashBoardFilter,
  previous: DashBoardFilter,
}

const resolvePeriod = (preset: PeriodPresetId, custom: DateRange, now: Date): ResolvedPeriod | null => {
  if (preset === "custom") {
    if (!custom.from || !custom.to || isDateRangeInvalid(custom)) {
      return null;
    }
    const range = getCustomRange(custom.from, custom.to);
    return { label: "Custom range", compareLabel: "the previous period", range, previous: getPreviousRange(range) };
  }
  const p = PERIOD_PRESETS.find(x => x.id === preset) ?? PERIOD_PRESETS[0];
  return { label: p.label, compareLabel: p.compareLabel, range: p.range(now), previous: p.previous(now) };
};

type Summary = { total: number, previousTotal: number };

export default function Dashboard() {
  const [now] = useState(() => new Date());
  const [preset, setPreset] = useState<PeriodPresetId>(DEFAULT_PERIOD);
  const [customRange, setCustomRange] = useState<DateRange>({ from: "", to: "" });

  const [summary, setSummary] = useState<Summary | null>(null);
  const [categoryData, setCategoryData] = useState<DonutChartData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [trendData, setTrendData] = useState<BarChartData[]>([]);

  const period = useMemo(() => resolvePeriod(preset, customRange, now), [preset, customRange, now]);

  const { expensesVersion } = useAddExpense();

  useEffect(() => {
    getDashboardBarChartData(getTimeseriesRange(now))
      .then(data => setTrendData(data ?? []))
      .catch(console.error);
  }, [now, expensesVersion]);

  useEffect(() => {
    if (!period) {
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    Promise.all([
      getDashboardDetails(period.range, period.previous),
      getDashboardChartData(period.range),
    ])
      .then(([details, categories]) => {
        if (cancelled) return;
        setSummary({ total: details?.currentMonthExpense ?? 0, previousTotal: details?.previousExpense ?? 0 });
        setCategoryData([...(categories ?? [])].sort((a, b) => (b.totalAmount ?? 0) - (a.totalAmount ?? 0)));
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, expensesVersion]);

  const cyclePreset = isCyclePreset(preset);
  const isCurrentCycle = preset === "billing";
  const periodKey = period && cyclePreset ? getPeriodKey(period.range) : null;

  const [budgetResponse, setBudgetResponse] = useState<BudgetResponse | null>(null);
  const [budgetLoading, setBudgetLoading] = useState<boolean>(false);
  const [budgetSheetOpen, setBudgetSheetOpen] = useState<boolean>(false);

  useEffect(() => {
    setBudgetResponse(null);
    if (!periodKey) {
      setBudgetLoading(false);
      return;
    }
    let cancelled = false;
    setBudgetLoading(true);
    getBudget("cycle", periodKey)
      .then(res => {
        if (!cancelled) setBudgetResponse(res ?? { budget: null, previous: null });
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setBudgetLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [periodKey]);

  const onSaveBudget = async (amount: number) => {
    if (!period || !periodKey) {
      return;
    }
    const saved = await saveBudget({
      kind: "cycle",
      key: periodKey,
      startDate: period.range.startDate.toISOString(),
      endDate: period.range.endDate.toISOString(),
      amount,
    });
    setBudgetResponse(current => ({ budget: saved, previous: current?.previous ?? null }));
    setBudgetSheetOpen(false);
  };

  const onPresetChange = (value: PeriodPresetId) => {
    setPreset(value);
    setBudgetSheetOpen(false);
    if (value !== "custom") {
      setCustomRange({ from: "", to: "" });
    }
  };

  const showValues = Boolean(period) && !isLoading && summary;
  const showBudget = Boolean(showValues && cyclePreset && period && !budgetLoading && budgetResponse);

  return (
    <AppLayout title="Dashboard">
      <div className="mx-auto grid w-full max-w-xl gap-3 px-1 pb-8 lg:max-w-5xl lg:grid-cols-2 lg:items-start lg:gap-5">
        <div className="grid gap-3">
          <PeriodPicker
            preset={preset}
            customRange={customRange}
            onPresetChange={onPresetChange}
            onCustomRangeChange={setCustomRange}
          />

          <section className="grid gap-1 rounded-2xl bg-crimson p-4 text-white shadow-sm sm:p-5" aria-live="polite">
            <span className="text-xs font-semibold tracking-wide text-teal-100">{period?.label ?? "Custom range"}</span>
            <span className="text-4xl font-bold tracking-tight tabular-nums">
              {showValues ? formatCurrency(summary!.total) : "—"}
            </span>
            <span className="text-xs text-teal-100">
              {period ? formatDateRange(period.range.startDate, period.range.endDate) : "Pick a From and To date"}
            </span>
            {showValues && <ComparisonLine summary={summary!} compareLabel={period!.compareLabel} />}
          </section>

          {showBudget && (
            <BudgetCard
              periodLabel={period!.label}
              rangeStart={period!.range.startDate}
              rangeEnd={period!.range.endDate}
              spent={summary!.total}
              budget={budgetResponse!.budget}
              isCurrentCycle={isCurrentCycle}
              onSetBudget={() => setBudgetSheetOpen(true)}
            />
          )}

          {budgetSheetOpen && isCurrentCycle && period && periodKey && (
            <BudgetSheet
              open={budgetSheetOpen}
              onClose={() => setBudgetSheetOpen(false)}
              rangeStart={period.range.startDate}
              rangeEnd={period.range.endDate}
              budget={budgetResponse?.budget ?? null}
              previous={budgetResponse?.previous ?? null}
              lastCycleKey={getPeriodKey(period.previous)}
              lastCycleSpent={summary ? summary.previousTotal : null}
              onSave={onSaveBudget}
            />
          )}

          <section className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
            <h2 className="font-serif text-lg font-semibold">Where it went</h2>
            {!period ? (
              <p className="py-6 text-center text-sm text-gray-500">Pick a date range to see the breakdown.</p>
            ) : categoryData.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                {isLoading ? "Loading…" : "No expenses in this period."}
              </p>
            ) : (
              <div className={`grid grid-cols-[112px_1fr] items-center gap-4 transition-opacity ${isLoading ? "opacity-60" : ""}`}>
                <div className="w-[112px]">
                  <DonutChart chartData={categoryData} />
                </div>
                <CategoryLegend data={categoryData} />
              </div>
            )}
          </section>
        </div>

        <section className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
          <h2 className="font-serif text-lg font-semibold">Monthly trend</h2>
          <div className="h-44 sm:h-56">
            <BarChart chartData={trendData} />
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

function ComparisonLine({ summary, compareLabel }: { summary: Summary, compareLabel: string }) {
  const diff = summary.total - summary.previousTotal;
  if (summary.previousTotal === 0) {
    return <span className="mt-1 text-xs text-teal-50">No spending in {compareLabel}</span>;
  }
  if (diff === 0) {
    return <span className="mt-1 text-xs text-teal-50">Same as {compareLabel}</span>;
  }
  return (
    <span className="mt-1 text-xs text-teal-50">
      <span aria-hidden="true">{diff > 0 ? "▲" : "▼"}</span>{" "}
      <b className="font-semibold tabular-nums">{formatCurrency(Math.abs(diff))}</b> {diff > 0 ? "more" : "less"} than {compareLabel}
    </span>
  );
}

function CategoryLegend({ data }: { data: DonutChartData[] }) {
  return (
    <ul className="grid min-w-0 gap-2 text-sm">
      {data.map(item => (
        <li key={item.category} className="grid grid-cols-[10px_1fr_auto] items-center gap-2">
          <CategoryDot category={item.category} className="h-2.5 w-2.5 rounded-[3px]" />
          <span className="truncate text-gray-900">{getCategoryName(item.category)}</span>
          <span className="font-semibold tabular-nums text-gray-900">
            {formatCurrency(item.totalAmount ?? 0)}
            <span className="ml-1 font-normal text-gray-500">{Math.round(Number(item.part))}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
