import "dotenv/config";
import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
	constructor() {
		const connectionString = process.env.DATABASE_URL?.trim();

		if (!connectionString) {
			throw new Error("DATABASE_URL must be set in backend/.env");
		}

		super({
			adapter: new PrismaPg({
				connectionString,
				max: 3,
				connectionTimeoutMillis: 5_000,
				idleTimeoutMillis: 10_000,
			}),
		});
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}
