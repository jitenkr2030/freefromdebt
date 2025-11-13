import { z } from 'zod'

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().min(1, 'Database URL is required').default('file:./dev.db'),
  
  // NextAuth
  NEXTAUTH_URL: z.string().url('Invalid NextAuth URL').default('http://localhost:3000'),
  NEXTAUTH_SECRET: z.string().min(32, 'NextAuth secret must be at least 32 characters').default('your-super-secret-key-that-is-at-least-32-characters-long'),
  
  // AI SDK (Optional)
  Z_AI_API_KEY: z.string().optional(),
  
  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_NAME: z.string().default('FreeFromDebt'),
  APP_VERSION: z.string().default('1.0.0'),
  
  // Email (Optional)
  EMAIL_SERVER_HOST: z.string().optional(),
  EMAIL_SERVER_PORT: z.coerce.number().optional(),
  EMAIL_SERVER_USER: z.string().optional(),
  EMAIL_SERVER_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  
  // Security
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  
  // File Upload
  MAX_FILE_SIZE_MB: z.coerce.number().default(10),
  UPLOAD_DIR: z.string().default('./uploads'),
  
  // Analytics (Optional)
  GOOGLE_ANALYTICS_ID: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
})

export function validateEnv() {
  try {
    const parsedEnv = envSchema.parse(process.env)
    return { 
      success: true as const, 
      data: parsedEnv
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:')
      error.errors.forEach((err) => {
        console.error(`  ${err.path.join('.')}: ${err.message}`)
      })
    }
    return { 
      success: false as const, 
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

export const env = envSchema.parse(process.env)