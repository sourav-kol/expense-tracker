import { CategoryTotal, DashboardSummary, PeriodRange, DashboardSummaryRequest, BarChartData } from '@/src/types';
import { api } from './api.service';

export const getDashboardDetails = async (filter: PeriodRange, previous?: PeriodRange): Promise<DashboardSummary> => {
    const body: DashboardSummaryRequest = previous
        ? { ...filter, previousStartDate: previous.startDate, previousEndDate: previous.endDate }
        : filter;
    return api.post("/api/dashboard", body)
        .then(res => res.data);
}

export const getDashboardChartData = async (filter: PeriodRange): Promise<CategoryTotal[]> => {
    return api.post("/api/dashboard/charts", filter)
        .then(res => res.data);
}

export const getDashboardBarChartData = async (filter: PeriodRange): Promise<BarChartData[]> => {
    return api.post("/api/dashboard/barchart", filter)
        .then(res => res.data);
}
