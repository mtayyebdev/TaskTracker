import { ipcMain } from 'electron'
import db from './database/database'

export const ipcHandler = () => {
  // Project handlers
  ipcMain.handle('createProject', (_, body) => {
    const { name, startsFrom, deadline } = body ?? {}
    if (!name || !startsFrom || !deadline) {
      return {
        success: false,
        message: 'Project name, startsFrom, and deadline are required'
      }
    }

    const result = db
      .prepare('INSERT INTO Projects (name, startsFrom, deadline) VALUES (?, ?, ?)')
      .run(name, startsFrom, deadline)

    if (result.changes === 0) {
      return {
        success: false,
        message: 'Project not added, Try again'
      }
    }

    return {
      success: true,
      message: 'Project added successfully',
      id: result.lastInsertRowid
    }
  })

  ipcMain.handle('getProjects', () => {
    const projects = db.prepare('SELECT * FROM Projects').all()

    return {
      success: true,
      message: 'All Projects',
      projects,
      totalProjects: projects.length
    }
  })

  ipcMain.handle('deleteProject', (_, id) => {
    const deleteProjectWithTodos = db.transaction((projectId) => {
      db.prepare('DELETE FROM Todos WHERE projectId = ?').run(projectId)
      return db.prepare('DELETE FROM Projects WHERE id = ?').run(projectId)
    })

    const result = deleteProjectWithTodos(id)
    if (result.changes === 0) {
      return {
        success: false,
        message: 'Project not found, Try again'
      }
    }

    return {
      success: true,
      message: 'Project deleted successfully'
    }
  })

  // Todo handlers
  ipcMain.handle('createTodo', (_, { projectId, body } = {}) => {
    const {
      content,
      start = null,
      end = null
    } = typeof body === 'string' ? { content: body } : (body ?? {})

    if (!projectId || !content) {
      return {
        success: false,
        message: 'projectId and todo content are required'
      }
    }

    const result = db
      .prepare('INSERT INTO Todos (content, start, end, projectId) VALUES (?, ?, ?, ?)')
      .run(content, start, end, projectId)

    if (result.changes === 0) {
      return {
        success: false,
        message: 'Todo not added, Try again'
      }
    }

    return {
      success: true,
      message: 'Todo added successfully',
      id: result.lastInsertRowid
    }
  })

  ipcMain.handle('getTodos', (_, projectId) => {
    const todos = db.prepare('SELECT * FROM Todos WHERE projectId = ?').all(projectId)
    const totalCompletedItems = todos.filter((t) => t.isCompleted === 1).length

    return {
      success: true,
      message: 'All Todos',
      todos,
      totalItems: todos.length,
      totalCompletedItems
    }
  })

  ipcMain.handle('deleteTodo', (_, { id, projectId } = {}) => {
    const result = db.prepare('DELETE FROM Todos WHERE id = ? AND projectId = ?').run(id, projectId)

    if (result.changes === 0) {
      return {
        success: false,
        message: 'Todo not found, Try again'
      }
    }

    return {
      success: true,
      message: 'Todo deleted successfully'
    }
  })

  ipcMain.handle('deleteTodos', (_, projectId) => {
    db.prepare('DELETE FROM Todos WHERE isCompleted = 1 AND projectId = ?').run(projectId)

    return {
      success: true,
      message: 'Completed Todos deleted successfully'
    }
  })

  ipcMain.handle('updateTodoStatus', (_, { id, projectId } = {}) => {
    const result = db
      .prepare(
        "UPDATE Todos SET isCompleted = NOT isCompleted, updatedAt = date('now','localtime') WHERE id = ? AND projectId = ?"
      )
      .run(id, projectId)

    if (result.changes === 0) {
      return {
        success: false,
        message: 'Todo not found, Try again'
      }
    }

    return {
      success: true,
      message: 'Todo Updated successfully'
    }
  })
}
