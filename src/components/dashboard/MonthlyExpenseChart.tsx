"use client";

import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, ChartOptions } from "chart.js";
import { DonutChartData } from '@/src/types';
import { getCategoryColor, getCategoryName } from '@/src/helper/categoryHelper';
import { formatCurrency } from '@/src/helper/stringHelper';

ChartJS.register(ArcElement, Tooltip);

type Props = {
  chartData: DonutChartData[];
}

// Donut for a white panel. No built-in legend: the page shows a labelled list beside it.
export const DonutChart = ({ chartData }: Props) => {
  const colors = useMemo(
    () => chartData.map(item => getCategoryColor(item.category)),
    [chartData]
  );

  const data = {
    labels: chartData.map(item => getCategoryName(item.category)),
    datasets: [
      {
        data: chartData.map(item => item.totalAmount ?? 0),
        backgroundColor: colors,
        hoverBackgroundColor: colors,
        borderColor: '#ffffff', // 2px surface gap between slices
        borderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    cutout: '62%',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${formatCurrency(Number(context.parsed))}`,
        },
      },
    },
  };

  return <Doughnut data={data} options={options} role="img" aria-label="Spending by category" />;
};
