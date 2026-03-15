import { Request } from 'express'

export interface StoreRequest extends Request {
	storeId: string
}
