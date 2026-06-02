import { Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { PrismaService } from 'src/libs/prisma/prisma.service'

import { MailService } from '../mail/mail.service'

@Injectable()
export class CronService {
	private readonly logger = new Logger(CronService.name)

	constructor(
		public readonly prismaService: PrismaService,
		public readonly mailService: MailService
	) {}

	// ─── 1. Прибираємо прострочені DB-токени ─────────────────────────────────
	// Токени верифікації/скидання паролю живуть 5 хв, але не видаляються самі.
	@Cron(CronExpression.EVERY_HOUR)
	async cleanExpiredTokens() {
		const { count } = await this.prismaService.token.deleteMany({
			where: { expiresIn: { lt: new Date() } }
		})
		if (count) this.logger.log(`Tokens: deleted ${count} expired`)
	}

	// ─── 2. Авто-деактивація завершених промоушенів ───────────────────────────
	// Встановлює isActive: false там, де endsAt вже минув.
	@Cron('0 */15 * * * *')
	async deactivateExpiredPromotions() {
		const { count } = await this.prismaService.promotion.updateMany({
			where: {
				isActive: true,
				endsAt: { lt: new Date() }
			},
			data: { isActive: false }
		})
		if (count) this.logger.log(`Promotions: deactivated ${count} expired`)
	}

	// ─── 3. Видаляємо старі неактивні промоушени (30+ днів) ──────────────────
	@Cron(CronExpression.EVERY_WEEK)
	async cleanOldPromotions() {
		const cutoff = new Date()
		cutoff.setDate(cutoff.getDate() - 30)

		const { count } = await this.prismaService.promotion.deleteMany({
			where: {
				isActive: false,
				updatedAt: { lt: cutoff }
			}
		})
		if (count) this.logger.log(`Promotions: deleted ${count} old inactive`)
	}

	// ─── 4. Прибираємо orphaned slug cache ───────────────────────────────────
	// Slug cache записи, де пов'язана сутність вже видалена.
	@Cron(CronExpression.EVERY_WEEK)
	async cleanOrphanedSlugCache() {
		const count = await this.prismaService.$executeRaw`
			DELETE FROM slug_caches
			WHERE
				(entity_type = 'PRODUCT'   AND entity_id NOT IN (SELECT id FROM products))
				OR (entity_type = 'CATEGORY'  AND entity_id NOT IN (SELECT id FROM categories))
				OR (entity_type = 'STORE'     AND entity_id NOT IN (SELECT id FROM stores))
				OR (entity_type = 'PROMOTION' AND entity_id NOT IN (SELECT id FROM promotions))
				OR (entity_type = 'BRAND'     AND entity_id NOT IN (SELECT id FROM brands))
				OR (entity_type = 'BLOG_POST' AND entity_id NOT IN (SELECT id FROM blogs))
		`
		if (count)
			this.logger.log(`SlugCache: deleted ${count} orphaned entries`)
	}

	// ─── 5. Прибираємо orphaned SEO записи ───────────────────────────────────
	@Cron(CronExpression.EVERY_WEEK)
	async cleanOrphanedSeo() {
		const count = await this.prismaService.$executeRaw`
			DELETE FROM seos
			WHERE
				(entity_type = 'PRODUCT'   AND entity_id NOT IN (SELECT id FROM products))
				OR (entity_type = 'CATEGORY'  AND entity_id NOT IN (SELECT id FROM categories))
				OR (entity_type = 'STORE'     AND entity_id NOT IN (SELECT id FROM stores))
				OR (entity_type = 'PROMOTION' AND entity_id NOT IN (SELECT id FROM promotions))
				OR (entity_type = 'BRAND'     AND entity_id NOT IN (SELECT id FROM brands))
		`
		if (count) this.logger.log(`SEO: deleted ${count} orphaned entries`)
	}

	// ─── 6. Очищення старих slug-записів (не primary, 3+ місяці) ─────────────
	// Старі не-основні slug-и (після перейменування) зберігаються для редиректів.
	// Через 3 місяці вже не потрібні.
	@Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
	async cleanOldSlugHistory() {
		const cutoff = new Date()
		cutoff.setMonth(cutoff.getMonth() - 3)

		const { count } = await this.prismaService.slug.deleteMany({
			where: {
				isPrimary: false,
				createdAt: { lt: cutoff }
			}
		})
		if (count) this.logger.log(`Slugs: deleted ${count} old non-primary`)
	}

	// ─── 7. Очищення старих курсів обміну (90+ днів) ─────────────────────────
	// ExchangeRate зберігає всю історію — для продуктивності лишаємо 90 днів.
	@Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
	async cleanOldExchangeRates() {
		const cutoff = new Date()
		cutoff.setDate(cutoff.getDate() - 90)

		const { count } = await this.prismaService.exchangeRate.deleteMany({
			where: { createdAt: { lt: cutoff } }
		})
		if (count)
			this.logger.log(`ExchangeRates: deleted ${count} old records`)
	}
}
