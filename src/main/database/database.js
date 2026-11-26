import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'todos.db')
const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

db.exec(`
    CREATE TABLE IF NOT EXISTS todo(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        isCompleted INTEGER NOT NULL DEFAULT 0 CHECK( isCompleted IN (0,1)),
        createdAt TEXT DEFAULT(date('now','localtime'))
    )
    `)

export default db
