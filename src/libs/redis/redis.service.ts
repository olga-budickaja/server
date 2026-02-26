import {
	Global,
	Injectable,
	OnModuleDestroy,
	OnModuleInit
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import Redis, { Redis as RedisClient } from 'ioredis'

@Global()
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
	private client!: RedisClient

	constructor(private readonly config: ConfigService) {}

	onModuleInit() {
		this.client = new Redis({
			host: this.config.get<string>('REDIS_HOST', 'localhost'),
			port: this.config.get<number>('REDIS_PORT', 6379),
			username: this.config.get<string>('REDIS_USER', 'default'),
			password: this.config.get<string>('REDIS_PASSWORD'),
			db: this.config.get<number>('REDIS_DB', 0),
			maxRetriesPerRequest: 3,
			lazyConnect: false
		})

		this.client.on('connect', () => {
			console.log('✅ Redis connected')
		})

		this.client.on('error', err => {
			console.error('❌ Redis error:', err)
		})
	}

	onModuleDestroy() {
		this.client.quit()
	}

	// ---------------------
	// Basic methods
	// ---------------------

	async set(
		key: string,
		value: string | object,
		ttlSeconds?: number
	): Promise<'OK'> {
		const storedValue =
			typeof value === 'string' ? value : JSON.stringify(value)

		if (ttlSeconds) {
			return this.client.set(key, storedValue, 'EX', ttlSeconds)
		}

		return this.client.set(key, storedValue)
	}

	async get(key: string): Promise<string | null> {
		return this.client.get(key)
	}

	async getJSON<T>(key: string): Promise<T | null> {
		const data = await this.client.get(key)
		if (!data) return null
		try {
			return JSON.parse(data) as T
		} catch {
			return null
		}
	}
	async del(key: string | string[]): Promise<number> {
		const keys = Array.isArray(key) ? key : [key]
		return this.client.del(keys)
	}

	async exists(key: string): Promise<boolean> {
		const result = await this.client.exists(key)
		return result === 1
	}

	async expire(key: string, ttlSeconds: number): Promise<boolean> {
		const result = await this.client.expire(key, ttlSeconds)
		return result === 1
	}

	async ttl(key: string): Promise<number> {
		return this.client.ttl(key)
	}

	async setJSON(key: string, value: any, ttlSeconds?: number) {
		return this.set(key, JSON.stringify(value), ttlSeconds)
	}

	getClient(): RedisClient {
		return this.client
	}
}
