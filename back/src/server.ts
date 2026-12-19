import 'dotenv/config'
import { createAiProvider } from './ai/index.js'
import { createApp } from './app.js'
import { loadConfig } from './config.js'
import { createSupabaseUserDataFactory } from './lib/userData.js'

let config
try {
  config = loadConfig()
} catch (err) {
  console.error(`[startup] ${(err as Error).message}`)
  process.exit(1)
}

const app = createApp({
  config,
  userDataFactory: createSupabaseUserDataFactory(config.supabaseUrl, config.supabaseAnonKey),
  ai: createAiProvider(config),
})

app.listen(config.port, () => {
  console.log(`[startup] API server on :${config.port} (AI_PROVIDER=${config.aiProvider})`)
})
