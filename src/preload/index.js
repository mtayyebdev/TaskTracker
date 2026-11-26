import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  createTodo: (text) => ipcRenderer.invoke("createTodo",text),
  getTodos: () => ipcRenderer.invoke("getTodos"),
  deleteTodo: (id) => ipcRenderer.invoke("deleteTodo",id),
  deleteTodos: () => ipcRenderer.invoke("deleteTodos"),
  updateTodoStatus: (id) => ipcRenderer.invoke("updateTodoStatus",id)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
