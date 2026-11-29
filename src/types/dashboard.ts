export type DashboardSummary = {
    total: number,
    previousTotal?: number,
}

export type PeriodRange = {
    startDate: Date,
    endDate: Date
}

export type DashboardSummaryRequest = PeriodRange & {
    previousStartDate?: Date,
    previousEndDate?: Date,
}

export type CategoryTotal = {
    percent: number,
    category: string,
    totalAmount?: number
}

export type BarChartData = {
    month: string,
    totalAmount?: number
}
