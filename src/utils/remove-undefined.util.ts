export function removeUndefined<T extends object>(obj: T) {
	const result: Partial<T> = {}

	for (const key in obj) {
		const value = obj[key]
		if (value !== undefined) {
			result[key] = value
		}
	}

	return result
}
