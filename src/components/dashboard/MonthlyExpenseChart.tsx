"use client";

import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { DefaultCategory } from '@/src/constants/appConstants';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { DonutChartData } from '@/src/types';
import { generateDistinctColors } from '@/src/helper/generateColors';

ChartJS.register(ArcElement, Tooltip, Legend);

type Props = {
  chartData: DonutChartData[];
}

export const DonutChart = (prop: Props) => {
  const { chartData } = prop;
  const colors = useMemo(() => generateDistinctColors(chartData?.length || 0), [chartData]);

  const data = {
    labels: (chartData ?? []).map(item => DefaultCategory[item.category] || item.category),
    datasets: [
      {
        data: chartData?.map(item => parseInt(item.part)),
        backgroundColor: colors,
        hoverBackgroundColor: colors,
        borderWidth: 1
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        align: 'center' as const,
        labels: {
          color: '#ffffff',
          font: {
            size: 14,
            weight: 'bold'
          },
        }
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: function (context: any) {
            return `${`${DefaultCategory[chartData[context.dataIndex].category]}`}: ${chartData[context.dataIndex].totalAmount}`;
          },
          title: function () {
            return `Category:`;
          }
        }
      },
    }
  };
  
  //@ts-ignore
  return <Doughnut data={data} options={options} />;
};

