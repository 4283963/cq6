import initSqlJs, { Database } from 'sql.js'
import fs from 'fs'
import path from 'path'
import { app } from 'electron'

let db: Database | null = null
let dbFilePath: string = ''

function getDbFilePath(): string {
  if (!dbFilePath) {
    const userDataPath = app.getPath('userData')
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true })
    }
    dbFilePath = path.join(userDataPath, 'vtuber_config.db')
  }
  return dbFilePath
}

export async function getDatabase(): Promise<Database> {
  if (db) return db

  const SQL = await initSqlJs({
    locateFile: (file) =>
      path.join(__dirname, '..', '..', '..', 'node_modules', 'sql.js', 'dist', file)
  })

  const dbPath = getDbFilePath()
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  return db
}

export function saveDatabase(): void {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(getDbFilePath(), buffer)
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase()
    db.close()
    db = null
  }
}
