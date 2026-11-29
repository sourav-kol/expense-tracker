'use client'
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AppLayout from "@/src/layout/CommonLayout";
import { Expense, ExpenseFilter, Paged, WeeklyExpenseSummary } from "@/src/types";
import { DefaultPaginationValue, PageSizeOptions } from "@/src/constants/appConstants";
import CategoryTag from "@/src/components/expense/CategoryTag";
import { getExpenses, createExpenses, getWeeklyGroupedExpenses } from "@/src/service/expense.service";
import { formattedDate, formatDateRange } from "@/src/helper/dateTimeHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { findExpenseRangePreset, getWeekStart } from "@/src/helper/periodHelper";
import { Button } from "@/src/components/ui/Button";
import Pagination from "@/src/components/ui/Pagination";
import AddExpenseDrawer from "@/src/components/expense/AddDrawer";
import RangeFilter from "@/src/components/expense/RangeFilter";
import { DateRange, isDateRangeInvalid } from "@/src/components/expense/DateRangeFilter";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/Table"

const columnHelper = createColumnHelper<Expense>();

const columns = [
  columnHelper.accessor(row => row.title, {
    id: 'Title',
    cell: info => <>{info.getValue()}</>
  }),
  columnHelper.accessor(row => row.category, {
    id: 'Category',
    cell: info => <CategoryTag category={info.getValue()} />
  }),
  columnHelper.accessor(row => row.createdDate, {
    id: 'Created Date',
    cell: info => <>{info.getValue()}</>
  }),
  columnHelper.accessor(row => row.amount, {
    id: 'Amount',
    cell: info => <>{info.getValue()}</>
  }),
]

// Formats raw expenses for display: readable date. The category id is kept so
// <CategoryTag> can show its name and color.
const toDisplayRows = (expenses: Expense[]): Expense[] =>
  expenses.map(item => ({
    ...item,
    createdDate: formattedDate(item.createdDate),
  }));

// Converts the picked calendar days (in the viewer's timezone) into an API filter:
// from local midnight of `from` up to, but not including, local midnight after `to`.
const toExpenseFilter = (range: DateRange): ExpenseFilter => {
  const filter: ExpenseFilter = {};
  if (range.from) {
    filter.from = new Date(`${range.from}T00:00:00`).toISOString();
  }
  if (range.to) {
    const dayAfter = new Date(`${range.to}T00:00:00`);
    dayAfter.setDate(dayAfter.getDate() + 1);
    filter.to = dayAfter.toISOString();
  }
  return filter;
};

const emptyList: Paged<Expense> = { data: [], total: 0 };

export default function Expenses() {
  const router = useRouter();
  const [now] = useState(() => new Date());
  const [expenseList, setExpenseList] = useState<Paged<Expense>>(emptyList);
  const [weeks, setWeeks] = useState<WeeklyExpenseSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(DefaultPaginationValue.page);
  const [pageSize, setPageSize] = useState<number>(DefaultPaginationValue.pageSize);
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [openDrawer, setDrawer] = useState<boolean>(false);

  const rangeInvalid = isDateRangeInvalid(dateRange);
  // "Last 4 weeks" shows the range grouped by week, in full; everything else is a paged list.
  const groupByWeek = Boolean(findExpenseRangePreset(dateRange, now)?.groupByWeek);

  useEffect(() => {
    if (rangeInvalid) {
      return;
    }

    let cancelled = false; // ignore responses that arrive after a newer request started
    setIsLoading(true);
    const filter = toExpenseFilter(dateRange);

    const request = groupByWeek
      ? getWeeklyGroupedExpenses(filter).then(res => {
        if (cancelled) return;
        setWeeks((res ?? []).map(week => ({ ...week, expenses: toDisplayRows(week.expenses) })));
      })
      : getExpenses({ page, pageSize }, filter).then(res => {
        if (cancelled || !res?.data) return;
        setExpenseList({ ...res, data: toDisplayRows(res.data) });
      });

    request
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, pageSize, dateRange, rangeInvalid, groupByWeek, reloadKey]);

  const toggleDrawer = () => {
    setDrawer(!openDrawer);
  }

  const onDateRangeChange = (range: DateRange) => {
    setDateRange(range);
    setPage(1);
  };

  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const onFinish = (e: Expense) => {
    createExpenses(e)
      .then(() => {
        setDrawer(false);
        // newest expenses are listed first, so show page 1 and refetch even if already there
        setPage(1);
        setReloadKey(key => key + 1);
      }).catch(console.error)
  }

  const onRowClick = (val: Expense) => {
    router.push(`/expense/${val._id}`)
  }

  const table = useReactTable({
    data: expenseList.data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const hasFilter = Boolean(dateRange.from || dateRange.to);
  const rows = table.getRowModel().rows;
  // `addHint` names the add control as it appears in each layout.
  const statusMessage = (addHint: string) => isLoading
    ? "Loading expenses…"
    : hasFilter
      ? "No expenses in this date range."
      : `No expenses yet. ${addHint}`;

  // Mobile first: one stacked list with a floating add button; table and inline button from `sm`.
  return (
    <AppLayout title="Expenses">
      <div className="flex flex-col gap-3 px-2 mb-3 sm:flex-row sm:items-start sm:justify-between sm:mb-4">
        <Button onClick={toggleDrawer} className="hidden sm:inline-flex">+ Add Expense</Button>
        <RangeFilter value={dateRange} onChange={onDateRangeChange} now={now} />
      </div>

      <div className="px-2 pb-24 space-y-4 sm:p-2">
        {groupByWeek ? (
          <WeekSections
            weeks={weeks}
            currentWeekStart={getWeekStart(now)}
            isLoading={isLoading}
            onRowClick={onRowClick}
          />
        ) : (
          <>
            {/* phone: stacked rows */}
            <ul
              className={`sm:hidden overflow-hidden rounded-lg border border-gray-200 bg-white divide-y divide-gray-100 transition-opacity ${isLoading ? "opacity-60" : ""}`}
              aria-busy={isLoading}
            >
              {rows.length === 0 ? (
                <li className="px-4 py-10 text-center text-sm text-gray-500">{statusMessage("Tap + to add your first one.")}</li>
              ) : (
                rows.map(row => <ExpenseListItem key={row.id} expense={row.original} onClick={onRowClick} />)
              )}
            </ul>

            {/* tablet and desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <Table className="min-w-full bg-white border border-gray-200">
                <TableHeader className="bg-crimson">
                  {table.getHeaderGroups().map(headerGroup => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                        <TableHead key={header.id} className="px-6 py-3 border-b border-gray-200 text-left text-sm font-medium text-white">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className={isLoading ? "opacity-60 transition-opacity" : "transition-opacity"} aria-busy={isLoading}>
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="px-4 py-10 text-center text-sm text-gray-500">
                        {statusMessage("Use + Add Expense to add your first one.")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map(row => (
                      <TableRow key={row.id} className="hover:bg-gray-50 px-2 cursor-pointer" onClick={() => onRowClick(row.original)}>
                        {row.getVisibleCells().map(cell => (
                          <TableCell key={cell.id} className="px-4 py-3 border-b border-gray-200 text-sm text-gray-700">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <Pagination
              page={page}
              pageSize={pageSize}
              total={expenseList.total}
              pageSizeOptions={PageSizeOptions}
              onPageChange={setPage}
              onPageSizeChange={onPageSizeChange}
            />
          </>
        )}
      </div>

      {/* phone: floating add button in thumb reach, clear of the home indicator */}
      <Button
        onClick={toggleDrawer}
        aria-label="Add expense"
        className="sm:hidden fixed z-20 h-14 w-14 rounded-full p-0 text-2xl font-light shadow-lg bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))]"
      >
        +
      </Button>

      {openDrawer && <AddExpenseDrawer openDrawer={openDrawer} toggleDrawer={toggleDrawer} onFinish={(e) => onFinish(e)} />}
    </AppLayout >
  );
}

// One tappable expense row: title and amount, with category and date underneath.
function ExpenseListItem({ expense, onClick }: { expense: Expense, onClick: (e: Expense) => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onClick(expense)}
        className="flex w-full min-h-[60px] items-center gap-3 px-4 py-3 text-left active:bg-gray-50 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-gray-900">{expense.title}</span>
          <span className="flex min-w-0 items-center gap-1 text-xs text-gray-500">
            <CategoryTag category={expense.category} className="shrink-0" />
            <span aria-hidden="true">·</span>
            <span className="truncate">{expense.createdDate}</span>
          </span>
        </span>
        <span className="shrink-0 font-semibold text-gray-900 tabular-nums">{formatCurrency(Number(expense.amount))}</span>
      </button>
    </li>
  );
}

type WeekSectionsProps = {
  weeks: WeeklyExpenseSummary[],
  currentWeekStart: Date,
  isLoading: boolean,
  onRowClick: (e: Expense) => void,
}

// Last 4 weeks: one section per week (Sunday to Saturday), newest first, each with its total.
function WeekSections({ weeks, currentWeekStart, isLoading, onRowClick }: WeekSectionsProps) {
  if (weeks.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white px-4 py-10 text-center text-sm text-gray-500">
        {isLoading ? "Loading expenses…" : "No expenses in the last 4 weeks."}
      </div>
    );
  }

  return (
    <div className={`grid gap-4 transition-opacity ${isLoading ? "opacity-60" : ""}`} aria-busy={isLoading}>
      {weeks.map(week => {
        const start = new Date(week.weekStartDate);
        const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
        const isCurrent = start.getTime() === currentWeekStart.getTime();
        return (
          <section key={start.toISOString()} className="grid gap-1.5" aria-label={`Week of ${formatDateRange(start, end)}`}>
            <div className="flex items-baseline justify-between gap-3 px-1">
              <h2 className="font-serif text-base font-semibold text-gray-900">
                {formatDateRange(start, end)}
                {isCurrent && (
                  <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 align-middle font-sans text-[11px] font-bold text-crimson">This week</span>
                )}
              </h2>
              <span className="shrink-0 font-bold tabular-nums text-gray-900">{formatCurrency(week.totalAmount)}</span>
            </div>
            <ul className="overflow-hidden rounded-lg border border-gray-200 bg-white divide-y divide-gray-100">
              {week.expenses.map(expense => (
                <ExpenseListItem key={String(expense._id)} expense={expense} onClick={onRowClick} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
