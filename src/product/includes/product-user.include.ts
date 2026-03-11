import { Prisma } from 'src/generated/prisma/client'
import { mapLanguage } from 'src/languages/utils/map-language.util'

export const productUserInclude = (lang: string, currencyId: string) =>
	({
		translations: { where: { language: mapLanguage(lang) } },
		category: true,
		seo: { where: { language: mapLanguage(lang) } },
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
		},
		productGroup: {
			include: {
				products: {
					include: {
						translations: {
							where: { language: mapLanguage(lang) }
						},
						attributes: {
							include: {
								attribute: true,
								attributeValue: true
							}
						}
					}
				}
			}
		}
	}) satisfies Prisma.ProductInclude
