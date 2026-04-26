import { z } from 'zod';

export const envSchema = z.object({
  VITE_API_BASE_URL: z.url({ message: "Invalid URL" }),
});

export type Env = z.infer<typeof envSchema>;

const result = envSchema.safeParse(import.meta.env)



if (!result.success) {
  console.error('env : ***** Config validation failed:');
  console.error(result.error);
  throw new Error('Environment configuration is invalid. Please check your .env.local file.');
}

export const env = result.data as Env;
