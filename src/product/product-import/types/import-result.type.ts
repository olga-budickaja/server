export interface ImportResult {
	sheetName: string
	rowNumber: number
	status: 'success' | 'error'
	productId?: string
	error?: string
}
