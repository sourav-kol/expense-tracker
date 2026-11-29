import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  Tooltip,
  BarElement,
  CategoryScale,
  LinearScale,
  ChartOptions,
} from "chart.js";

import { BarChartData } from '@/src/types';
import { MONTH_LABELS } from '@/src/constants/appConstants';
import { CURRENCY_SYMBOL, formatCurrency } from '@/src/helper/stringHelper';
import { useCaptions } from '@/src/hooks/useCaptions';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const TREND_COLOR = '#0D9488';
const TREND_PAST_COLOR = 'rgba(13, 148, 136, 0.45)';
const AXIS_TEXT = '#6b7280';
const GRID_LINE = '#eef0f2';

type Props = {
  chartData: BarChartData[];
}

export const BarChart = ({ chartData }: Props) => {
  const { captions } = useCaptions();
  const lastIndex = chartData.length - 1;

  const data = {
    labels: chartData.map(item => MONTH_LABELS[parseInt(item.month.split('-')[1]) - 1]),
    datasets: [
      {
        label: captions.dashboard.trendDatasetLabel,
        data: chartData.map(item => item.totalAmount ?? 0),
        backgroundColor: chartData.map((_, i) => (i === lastIndex ? TREND_COLOR : TREND_PAST_COLOR)),
        hoverBackgroundColor: TREND_COLOR,
        borderRadius: 4,
        maxBarThickness: 28,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => formatCurrency(Number(context.parsed.y)),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: AXIS_TEXT },
      },
      y: {
        beginAtZero: true,
        grid: { color: GRID_LINE },
        border: { display: false },
        ticks: {
          color: AXIS_TEXT,
          maxTicksLimit: 4,
          callback: (value) => {
            const n = Number(value);
            return n >= 1000 ? `${CURRENCY_SYMBOL}${n / 1000}k` : `${CURRENCY_SYMBOL}${n}`;
          },
        },
      },
    },
  };

  return <Bar data={data} options={options} role="img" aria-label={captions.dashboard.trendAria} />;
}
