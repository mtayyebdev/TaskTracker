import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'todos.db')
const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

db.exec(`
    CREATE TABLE IF NOT EXISTS Projects(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        startsFrom DATETIME NOT NULL,
        deadline DATETIME NOT NULL,
        createdAt TEXT DEFAULT(date('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS Todos(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        isCompleted INTEGER NOT NULL DEFAULT 0 CHECK( isCompleted IN (0,1)),
        start TEXT DEFAULT NULL,
        end TEXT DEFAULT NULL,
        createdAt TEXT DEFAULT(date('now','localtime')),
        updatedAt DATETIME DEFAULT(date('now','localtime')),
        projectId INTEGER NOT NULL,

        FOREIGN KEY (projectId) REFERENCES Projects(id)
    )
    `)

export default db
