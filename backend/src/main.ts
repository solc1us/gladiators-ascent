import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./app.module";

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	app.enableShutdownHooks();
	app.use(helmet());
	app.use(
		(
			_request: unknown,
			response: { setHeader(name: string, value: string): void },
			next: () => void,
		) => {
			response.setHeader("Cache-Control", "private, no-store");
			next();
		},
	);
	const configuredOrigin =
		process.env.CORS_ORIGIN?.trim() || process.env.FRONTEND_ORIGIN?.trim();

	const origins = (
		configuredOrigin || (process.env.VERCEL ? "" : "http://localhost:5173")
	)
		.split(",")
		.map((origin) => origin.trim())
		.filter(Boolean)
		.map((origin) => {
			const url = new URL(origin);
			if (
				!["http:", "https:"].includes(url.protocol) ||
				url.username ||
				url.password ||
				url.pathname !== "/" ||
				url.search ||
				url.hash
			) {
				throw new Error("FRONTEND_ORIGIN must contain valid HTTP(S) origins");
			}
			return url.origin;
		});
	app.enableCors({
		origin: origins,
		allowedHeaders: ["Authorization", "Content-Type"],
	});
	app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
	await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
