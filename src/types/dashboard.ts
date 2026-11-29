export type DashBoard = {
    totalExpense?: string,
    currentMonthExpense: number,
    // Present when the request included a previous period.
    previousExpense?: number,
}

export type DashBoardFilter = {
    startDate: Date,
    endDate: Date
}

// Body of POST /api/dashboard: the period, plus an optional previous period to compare against.
export type DashBoardRequest = DashBoardFilter & {
    previousStartDate?: Date,
    previousEndDate?: Date,
}

export type DonutChartData = {
    part: string,
    category: string,
    totalAmount?: number
}

export type BarChartData = {
    month: string,
    totalAmount?: number
}
