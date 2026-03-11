import { Prisma } from 'src/generated/prisma/client'
import { mapLanguage } from 'src/languages/utils/map-language.util'

export const productCatalogInclude = (lang: string, currencyId: string) =>
	({
		translations: { where: { language: mapLanguage(lang) } },
		category: {
			where: {
				translations: {
					some: { language: mapLanguage(lang) }
				}
			}
		},
		attributes: {
			include: {
				attribute: {
					include: {
						translations: {
							where: { language: mapLanguage(lang) }
						}
					}
				},
				attributeValue: {
					include: {
						translations: {
							where: { language: mapLanguage(lang) }
						}
					}
				}
			}
		},
		productVariants: {
			include: {
				attributes: {
					include: {
						attributeValue: {
							include: {
								translations: {
									where: {
										language: mapLanguage(lang)
									}
								},
								attribute: {
									include: {
										translations: {
											where: {
												language: mapLanguage(lang)
											}
										}
									}
								}
							}
						},
						productAttribute: {
							include: {
								attribute: {
									include: {
										translations: {
											where: {
												language: mapLanguage(lang)
											}
										}
									}
								}
							}
						}
					}
				},
				prices: { where: { currencyId } }
			}
		}
	}) satisfies Prisma.ProductInclude
