import "server-only";
import { z } from "zod";

// Validates and exposes server-only configuration. Importing "server-only"
// guarantees a build error if this module is ever pulled into a client bundle,
// so secrets cannot leak to the browser.
const envSchema = z.object({
  AUTH_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  OAUTH_TENANT: z.string().min(1),
  CLIENT_ID: z.string().min(1),
  CLIENT_SECRET: z.string().min(1),
  SESSION_PASSWORD: z
    .string()
    .min(32, "SESSION_PASSWORD must be at least 32 characters"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(
    `Invalid server environment. Check your .env.local:\n${issues}`
  );
}

export const env = parsed.data;
