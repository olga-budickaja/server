export function buildScoreMap({
	slugIds,
	titleIds,
	mediaIds
}: {
	slugIds: string[]
	titleIds: string[]
	mediaIds: string[]
}) {
	const scoreMap = new Map<string, number>()

	const addScore = (ids: string[], score: number) => {
		ids.forEach(id => {
			scoreMap.set(id, (scoreMap.get(id) || 0) + score)
		})
	}

	addScore(slugIds, 3)
	addScore(titleIds, 2)
	addScore(mediaIds, 1)

	return scoreMap
}
