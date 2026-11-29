import AppLayout from "@/src/layout/commonLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { useEffect, useState } from "react";
import { getDashboardChartData, getDashboardDetails, getDashboardBarChartData } from "@/src/service/dashboard.service";
import { DonutChartData, BarChartData, DashBoard, DashBoardFilter } from "@/src/types";
import { formattedDate } from "@/src/helper/dateTimeHelper";

import { DonutChart } from "@/src/components/dashboard/MonthlyExpenseChart";
import { BarChart } from "@/src/components/dashboard/BarChart";

const BILLING_CYCLE_DAY = 12;

// Calendar month containing `now`.
const getCurrentMonthRange = (now: Date): DashBoardFilter => ({
  startDate: new Date(now.getFullYear(), now.getMonth(), 1),
  endDate: new Date(now.getFullYear(), now.getMonth() + 1)
});

// Billing cycle runs from the 12th of one month to the 12th of the next.
const getBillingRange = (now: Date): DashBoardFilter => {
  const startMonth = now.getDate() >= BILLING_CYCLE_DAY ? now.getMonth() : now.getMonth() - 1;
  return {
    startDate: new Date(now.getFullYear(), startMonth, BILLING_CYCLE_DAY),
    endDate: new Date(now.getFullYear(), startMonth + 1, BILLING_CYCLE_DAY)
  };
};

// Last three billing-aligned months, for the timeseries chart.
const getTimeseriesRange = (now: Date): DashBoardFilter => ({
  startDate: new Date(now.getFullYear(), now.getMonth() - 3, BILLING_CYCLE_DAY),
  endDate: new Date(now.getFullYear(), now.getMonth(), BILLING_CYCLE_DAY)
});

export default function Dashboard() {

  const [dashBoardDetails, setDashBoardDetails] = useState<DashBoard>();
  const [billingExpense, setBillingExpense] = useState<DashBoard>();

  const [dateRange, setDateRange] = useState<DashBoardFilter>();
  const [billingDateRange, setBillingDateRange] = useState<DashBoardFilter>();

  const [monthlyChartData, setMonthlyChartData] = useState<DonutChartData[]>([]);
  const [billlingChartData, setBillingChartData] = useState<DonutChartData[]>([]);
  const [billlingBarChartData, setBillingBarChartData] = useState<BarChartData[]>([]);

  useEffect(() => {
    const now = new Date();
    const monthFilter = getCurrentMonthRange(now);
    const billingFilter = getBillingRange(now);
    const timeseriesFilter = getTimeseriesRange(now);

    setDateRange(monthFilter);
    setBillingDateRange(billingFilter);

    getDashboardDetails(monthFilter)
      .then(data => setDashBoardDetails({ ...data, totalExpense: "N/A" }))
      .catch(console.error);

    getDashboardDetails(billingFilter)
      .then(data => setBillingExpense({ ...data, totalExpense: "N/A" }))
      .catch(console.error);

    getDashboardChartData(monthFilter)
      .then(setMonthlyChartData)
      .catch(console.error);

    getDashboardChartData(billingFilter)
      .then(setBillingChartData)
      .catch(console.error);

    getDashboardBarChartData(timeseriesFilter)
      .then(setBillingBarChartData)
      .catch(console.error);
  }, []);

  return (
    <AppLayout title="Dashboard">
      <div className="flex flex-col lg:flex-row justify-center items-center gap-6 mb-6">
        <SummaryCard
          title="Expense This Month"
          range={dateRange}
          amount={dashBoardDetails?.currentMonthExpense}
          chartData={monthlyChartData}
        />
        <SummaryCard
          title="Billing Expense"
          range={billingDateRange}
          amount={billingExpense?.currentMonthExpense}
          chartData={billlingChartData}
        />

        {/* bar chart */}
        <Card className="w-11/12 md:w-5/12 max-w-md bg-crimson text-white">
          <CardHeader>
            <CardTitle className="font-bold">Billing Expense Timeseries</CardTitle>
          </CardHeader>
          <CardContent>
            <hr className="my-4 border-white/30" />
            <CardContent className="flex justify-center items-center">
              <BarChart chartData={billlingBarChartData} />
            </CardContent>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

type SummaryCardProps = {
  title: string,
  range?: DashBoardFilter,
  amount?: number,
  chartData: DonutChartData[]
}

function SummaryCard({ title, range, amount, chartData }: SummaryCardProps) {
  return (
    <Card className="w-11/12 md:w-5/12 max-w-md bg-crimson text-white">
      <CardHeader>
        <CardTitle className="font-bold">{title}</CardTitle>
        <p className="text-xs">
          {range &&
            `${formattedDate(range.startDate.toString())} - ${formattedDate(range.endDate.toString())}`}
        </p>
      </CardHeader>
      <CardContent>
        <p className="text-2xl">₹ {amount}</p>
        <hr className="my-4 border-white/30" />
        <CardContent className="flex justify-center items-center">
          <DonutChart chartData={chartData} />
        </CardContent>
      </CardContent>
    </Card>
  );
}
