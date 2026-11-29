export type Pagination = {
    page: number,
    pageSize: number,
}

export type Paged<T> = {
    data: T[],
    total: number,
    totalAmount?: number
}
