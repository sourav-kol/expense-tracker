'use client'
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import AppLayout from "@/src/layout/CommonLayout";
import { Expense, ExpenseFilter, Paged, WeeklyExpenseSummary } from "@/src/types";
import { DefaultPaginationValue, PageSizeOptions } from "@/src/constants/appConstants";
import CategoryTag from "@/src/components/expense/CategoryTag";
import { getExpenses, getWeeklyGroupedExpenses } from "@/src/service/expense.service";
import { formattedDate, formatDateRange } from "@/src/helper/dateTimeHelper";
import { formatCurrency } from "@/src/helper/stringHelper";
import { findExpenseRangePreset, getWeekStart } from "@/src/helper/periodHelper";
import Pagination from "@/src/components/ui/Pagination";
import { Button } from "@/src/components/ui/Button";
import { useAddExpense } from "@/src/components/expense/AddExpenseProvider";
import RangeFilter from "@/src/components/expense/RangeFilter";
import { CategoryChips, FilterSummary, SearchBox } from "@/src/components/expense/SearchFilter";
import FilterPanel from "@/src/components/expense/FilterPanel";
import { DateRange, isDateRangeInvalid } from "@/src/components/expense/DateRangeFilter";
import { useCaptions } from "@/src/hooks/useCaptions";
import { formatCaption } from "@/src/context/CaptionsContext";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/Table"

const columnHelper = createColumnHelper<Expense>();

const toDisplayRows = (expenses: Expense[]): Expense[] =>
  expenses.map(item => ({
    ...item,
    createdDate: formattedDate(item.createdDate),
  }));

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

const emptyList: Paged<Expense> = { data: [], total: 0, totalAmount: 0 };

export default function Expenses() {
  const router = useRouter();
  const { captions } = useCaptions();

  const columns = useMemo(() => [
    columnHelper.accessor(row => row.title, {
      id: 'Title',
      header: captions.common.fieldTitle,
      cell: info => <>{info.getValue()}</>
    }),
    columnHelper.accessor(row => row.category, {
      id: 'Category',
      header: captions.common.fieldCategory,
      cell: info => <CategoryTag category={info.getValue()} />
    }),
    columnHelper.accessor(row => row.createdDate, {
      id: 'Created Date',
      header: captions.expenses.columnDateAdded,
      cell: info => <>{info.getValue()}</>
    }),
    columnHelper.accessor(row => row.amount, {
      id: 'Amount',
      header: captions.common.fieldAmount,
      cell: info => <>{info.getValue()}</>
    }),
  ], [captions]);
  const [now] = useState(() => new Date());
  const [expenseList, setExpenseList] = useState<Paged<Expense>>(emptyList);
  const [weeks, setWeeks] = useState<WeeklyExpenseSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(DefaultPaginationValue.page);
  const [pageSize, setPageSize] = useState<number>(DefaultPaginationValue.pageSize);
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const [query, setQuery] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const { expensesVersion } = useAddExpense();

  useEffect(() => {
    if (expensesVersion > 0) setPage(1);
  }, [expensesVersion]);

  const rangeInvalid = isDateRangeInvalid(dateRange);
  const groupByWeek = Boolean(findExpenseRangePreset(dateRange, now)?.groupByWeek);

  useEffect(() => {
    if (rangeInvalid) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    const filter: ExpenseFilter = { ...toExpenseFilter(dateRange), q: query, category };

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
  }, [page, pageSize, dateRange, rangeInvalid, groupByWeek, query, category, expensesVersion]);

  const onDateRangeChange = (range: DateRange) => {
    setDateRange(range);
    setPage(1);
  };

  const onQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const onCategoryChange = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setDateRange({ from: "", to: "" });
    setPage(1);
  };

  const onRowClick = (val: Expense) => {
    router.push(`/expense/${val._id}`)
  }

  const table = useReactTable({
    data: expenseList.data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const rows = table.getRowModel().rows;
  const hasSearch = Boolean(query || category);
  const hasDates = Boolean(dateRange.from || dateRange.to);

  const resultCount = groupByWeek
    ? weeks.reduce((sum, week) => sum + week.expenses.length, 0)
    : expenseList.total;
  const resultTotal = groupByWeek
    ? weeks.reduce((sum, week) => sum + week.totalAmount, 0)
    : expenseList.totalAmount ?? 0;

  const emptyState = (addHint: string) => (
    <EmptyState
      isLoading={isLoading}
      hasSearch={hasSearch}
      hasDates={hasDates}
      dateMessage={groupByWeek ? captions.expenses.emptyLast4Weeks : captions.expenses.emptyRange}
      addHint={addHint}
      onClearFilters={clearFilters}
    />
  );

  return (
    <AppLayout title={captions.navigation.expenses}>
      <div className="mb-3 grid grid-cols-1 gap-3 px-2">
        <FilterPanel dateRange={dateRange} query={query} category={category} now={now} onClear={clearFilters}>
          <SearchBox query={query} onQueryChange={onQueryChange} />
          <CategoryChips category={category} onCategoryChange={onCategoryChange} />
          <RangeFilter value={dateRange} onChange={onDateRangeChange} now={now} datesAlwaysVisible />
        </FilterPanel>
        <FilterSummary
          count={resultCount}
          totalAmount={resultTotal}
          category={category}
          query={query}
          isLoading={isLoading}
        />
      </div>

      <div className="px-2 space-y-4">
        {groupByWeek ? (
          <WeekSections
            weeks={weeks}
            currentWeekStart={getWeekStart(now)}
            isLoading={isLoading}
            onRowClick={onRowClick}
            emptyState={emptyState(captions.expenses.emptyAddHintTap)}
          />
        ) : (
          <>
            <ul
              className={`sm:hidden overflow-hidden rounded-lg border border-gray-200 bg-white divide-y divide-gray-100 transition-opacity ${isLoading ? "opacity-60" : ""}`}
              aria-busy={isLoading}
            >
              {rows.length === 0 ? (
                <li>{emptyState(captions.expenses.emptyAddHintTap)}</li>
              ) : (
                rows.map(row => <ExpenseListItem key={row.id} expense={row.original} onClick={onRowClick} />)
              )}
            </ul>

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
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={columns.length} className="p-0">
                        {emptyState(formatCaption(captions.expenses.emptyAddHintButton, { button: captions.common.addExpense }))}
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
    </AppLayout>
  );
}

type EmptyStateProps = {
  isLoading: boolean,
  hasSearch: boolean,
  hasDates: boolean,
  dateMessage: string,
  addHint: string,
  onClearFilters: () => void,
}

function EmptyState({ isLoading, hasSearch, hasDates, dateMessage, addHint, onClearFilters }: EmptyStateProps) {
  const { captions } = useCaptions();
  if (isLoading) {
    return <p className="px-4 py-10 text-center text-sm text-gray-500">{captions.common.loading}</p>;
  }
  if (hasSearch) {
    return (
      <div className="grid justify-items-center gap-3 px-4 py-10 text-center">
        <p className="font-serif text-lg font-semibold text-gray-900">{captions.expenses.noMatchTitle}</p>
        <p className="text-sm text-gray-500">{captions.expenses.noMatchHint}</p>
        <Button variant="outline" className="h-11 px-5" onClick={onClearFilters}>{captions.common.clearFilters}</Button>
      </div>
    );
  }
  return (
    <p className="px-4 py-10 text-center text-sm text-gray-500">
      {hasDates ? dateMessage : `${captions.common.noExpensesYet} ${addHint}`}
    </p>
  );
}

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
  emptyState: React.ReactNode,
}

function WeekSections({ weeks, currentWeekStart, isLoading, onRowClick, emptyState }: WeekSectionsProps) {
  const { captions } = useCaptions();
  if (weeks.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white">
        {emptyState}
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
          <section key={start.toISOString()} className="grid gap-1.5" aria-label={formatCaption(captions.expenses.weekAria, { range: formatDateRange(start, end) })}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-serif text-base font-semibold text-gray-900">
                {formatDateRange(start, end)}
                {isCurrent && (
                  <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 align-middle font-sans text-[11px] font-bold text-crimson">{captions.expenses.thisWeek}</span>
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
