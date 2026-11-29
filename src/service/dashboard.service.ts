import { DonutChartData, DashBoard, DashBoardFilter, DashBoardRequest, BarChartData } from '@/src/types';
import { api } from './api.service';

// Total for `filter`; pass `previous` to also get `previousExpense` in the same call.
export const getDashboardDetails = async (filter: DashBoardFilter, previous?: DashBoardFilter): Promise<DashBoard> => {
    const body: DashBoardRequest = previous
        ? { ...filter, previousStartDate: previous.startDate, previousEndDate: previous.endDate }
        : filter;
    return api.post("/api/dashboard", body)
        .then((res) => {
            return res.data
        });
}


export const getDashboardChartData = async (filter: DashBoardFilter): Promise<DonutChartData[]> => {
    return api.post("/api/dashboard/charts", filter)
        .then((res) => {
            return res.data
        });
}

export const getDashboardBarChartData = async (filter: DashBoardFilter): Promise<BarChartData[]> => {
    return api.post("/api/dashboard/barchart", filter)
        .then((res) => {
            return res.data
        });
}
