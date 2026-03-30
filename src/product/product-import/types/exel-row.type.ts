export type ExcelRow = {
	CategoryId?: string
	GroupId?: string
	Price?: number | string
	IsActive?: boolean
	IsFeatured?: boolean
	Order?: number | string

	Title_UA?: string
	Title_EN?: string
	Description_UA?: string
	Description_EN?: string

	[key: string]: unknown
}
