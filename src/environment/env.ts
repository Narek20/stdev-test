import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  CLIENT_BASE_URL: z.string().optional(),

  POSTGRES_TYPE: z.literal("postgres").default("postgres"),
  POSTGRES_HOST: z.string().min(1),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_NAME: z.string().min(1),
  POSTGRES_USERNAME: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(20),
  JWT_ACCESS_EXPIRES_IN: z.number().default(3600),
});

const parsed = envSchema.safeParse({
  ...process.env,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN
    ? Number(process.env.JWT_ACCESS_EXPIRES_IN)
    : undefined,
});
if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const p = parsed.data;

const env = {
  port: p.PORT,
  nodeEnv: p.NODE_ENV,
  clientBaseUrl: p.CLIENT_BASE_URL,
  isProduction: p.NODE_ENV === "production",

  databaseType: p.POSTGRES_TYPE,
  databaseHost: p.POSTGRES_HOST,
  databasePort: p.POSTGRES_PORT,
  databaseName: p.POSTGRES_NAME,
  databaseUsername: p.POSTGRES_USERNAME,
  databasePassword: p.POSTGRES_PASSWORD,

  jwtAccessSecret: p.JWT_ACCESS_SECRET,
  jwtAccessExpiresIn: p.JWT_ACCESS_EXPIRES_IN,
};

export default env;
export type Env = typeof env;
