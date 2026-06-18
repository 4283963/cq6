import { getDatabase, saveDatabase, closeDatabase } from './connection'
import { initSchema } from './schema'

export { phonemeDao, blendshapeDao } from './dao'
export type { Phoneme, Blendshape } from './dao'
export { getDatabase, saveDatabase, closeDatabase } from './connection'

export async function initDatabase(): Promise<void> {
  const db = await getDatabase()
  initSchema(db)
  saveDatabase()
}

export async function withDatabase<T>(fn: (db: Awaited<ReturnType<typeof getDatabase>>) => T): Promise<T> {
  const db = await getDatabase()
  try {
    const result = fn(db)
    saveDatabase()
    return result
  } catch (error) {
    saveDatabase()
    throw error
  }
}
