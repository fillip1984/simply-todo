import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL environment variable")
}

const queryClient = postgres(databaseUrl, {
  prepare: false,
})

export const db = drizzle({
  client: queryClient,
})
