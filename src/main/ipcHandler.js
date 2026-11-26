import { ipcMain } from 'electron'
import db from './database/database'

export const ipcHandler = () => {
  ipcMain.handle('createTodo', (e,text) => {
    console.log(e);
    
    const todo = db.prepare('INSERT INTO todo (content) VALUES (?)').run(text)
    if (todo.changes === 0) {
      return {
        success: false,
        message: 'Todo not added, Try again'
      }
    }

    return {
      success: true,
      message: 'Todo added successfully'
    }
  })

  ipcMain.handle('getTodos', (e) => {
    console.log(e);
    
    const todos = db.prepare('SELECT * FROM todo').all()
    const completed = db.prepare('SELECT * FROM todo WHERE isCompleted=1').all()

    return {
      success: true,
      message: 'All Todos',
      todos,
      totalItems: todos.length,
      totalCompletedItems: completed.length
    }
  })

  ipcMain.handle('deleteTodo', (e,id) => {
    console.log(e);
    
    const todo = db.prepare('DELETE FROM todo WHERE id=?').run(id)
    if (todo.changes === 0) {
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

  ipcMain.handle('deleteTodos', () => {
    db.prepare('DELETE FROM todo WHERE isCompleted=1').run()

    return {
      success: true,
      message: 'Completed Todos deleted successfully'
    }
  })

  ipcMain.handle('updateTodoStatus', (e,id) => {
    console.log(e);

    const todo = db.prepare('UPDATE todo SET isCompleted = NOT isCompleted WHERE id = ?').run(id)
    if (todo.changes === 0) {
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
