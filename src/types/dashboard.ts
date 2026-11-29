export type DashBoard = {
    totalExpense?: string,
    currentMonthExpense: number,
    previousExpense?: number,
}

export type DashBoardFilter = {
    startDate: Date,
    endDate: Date
}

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
