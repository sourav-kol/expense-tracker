"use client";

import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, ChartOptions } from "chart.js";
import { DonutChartData } from '@/src/types';
import { getCategoryColor } from '@/src/helper/categoryHelper';
import { formatCurrency } from '@/src/helper/stringHelper';
import { useCaptions } from '@/src/hooks/useCaptions';
import { formatCaption } from "@/src/context/CaptionsContext";

ChartJS.register(ArcElement, Tooltip);

type Props = {
  chartData: DonutChartData[];
}

export const DonutChart = ({ chartData }: Props) => {
  const { captions, categoryName } = useCaptions();
  const colors = useMemo(
    () => chartData.map(item => getCategoryColor(item.category)),
    [chartData]
  );

  const data = {
    labels: chartData.map(item => categoryName(String(item.category))),
    datasets: [
      {
        data: chartData.map(item => item.totalAmount ?? 0),
        backgroundColor: colors,
        hoverBackgroundColor: colors,
        borderColor: '#ffffff',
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
          label: (context) => formatCaption(captions.dashboard.donutTooltip, { category: context.label, amount: formatCurrency(Number(context.parsed)) }),
        },
      },
    },
  };

  return <Doughnut data={data} options={options} role="img" aria-label={captions.dashboard.donutAria} />;
};
