export function getPagination(page?: number, limit?: number) {
	const DEFAULT_PAGE = 1
	const DEFAULT_LIMIT = 10

	const currentPage = page && page > 0 ? page : DEFAULT_PAGE
	const currentLimit = limit && limit > 0 ? limit : DEFAULT_LIMIT
	const skip = (currentPage - 1) * currentLimit

	return {
		skip,
		take: currentLimit,
		page: currentPage,
		limit: currentLimit
	}
}
