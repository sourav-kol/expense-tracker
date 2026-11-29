'use client'
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AppLayout from "@/src/layout/commonLayout";
import { Expense, Paged, Pagination } from "@/src/types";
import { DefaultPaginationValue, DefaultCategory } from "@/src/constants/AppConstants";
import { getExpenses, createExpenses } from "@/src/service/expense.service";
import { formattedDate } from "@/src/helper/dateTimeHelper";
import { Button } from "@/src/components/ui/button";
import AddExpenseDrawer from "@/src/components/Expense/AddDrawer";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/table"

const defaultFilter: Pagination = {
  page: DefaultPaginationValue.page,
  pageSize: DefaultPaginationValue.pageSize
}

const columnHelper = createColumnHelper<Expense>();

const columns = [
  columnHelper.accessor(row => row.title, {
    id: 'Title',
    cell: info => <>{info.getValue()}</>
  }),
  columnHelper.accessor(row => row.category, {
    id: 'Category',
    cell: info => <>{info.getValue()}</>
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

// Formats raw expenses for display: readable date and category label.
const toDisplayRows = (expenses: Expense[]): Expense[] =>
  expenses.map(item => ({
    ...item,
    createdDate: formattedDate(item.createdDate),
    category: DefaultCategory[item.category.toString()]
  }));

export default function Expenses() {
  const router = useRouter();
  const [expenseList, setExpenseList] = useState<Paged<Expense>>({
    data: [],
    total: 0
  });

  const [openDrawer, setDrawer] = useState<boolean>(false);

  const toggleDrawer = () => {
    setDrawer(!openDrawer);
  }

  const getExpenseData = (filter: Pagination) => {
    getExpenses(filter)
      .then((res) => {
        if (!res?.data) {
          return;
        }
        setExpenseList({ ...res, data: toDisplayRows(res.data) });
      })
      .catch(console.error);
  };

  const onFinish = (e: Expense) => {
    createExpenses(e)
      .then(() => {
        setDrawer(false);
        getExpenseData(defaultFilter)
      }).catch(console.error)
  }

  const onRowClick = (val: Expense) => {
    router.push(`/expense/${val._id}`)
  }

  useEffect(() => {
    getExpenseData(defaultFilter);

    return () => {
      setExpenseList({
        data: [],
        total: 0
      });
      setDrawer(false);
    }
  }, [])

  const table = useReactTable({
    data: expenseList.data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <AppLayout title="Expense">
      <div className="flex justify-end mb-4">
        <Button className="bg-gray-800 text-white hover:bg-crimson" onClick={toggleDrawer}>Add Expense</Button>
      </div>
      <div className="p-2 mt-4">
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
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id} className="hover:bg-gray-50 px-2" onClick={() => onRowClick(row.original)}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id} className="px-4 py-3 border-b border-gray-200 text-sm text-gray-700">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {openDrawer && <AddExpenseDrawer openDrawer={openDrawer} toggleDrawer={toggleDrawer} onFinish={(e) => onFinish(e)} />}
    </AppLayout >
  );
}
