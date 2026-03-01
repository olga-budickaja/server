interface TextMessagePin {
	title: string
	info: string
}

export interface TextMessage {
	preview: string
	title: string
	greeting: string
	link: string
	help: string
	pin?: TextMessagePin
}
