import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // project apis...
  createProject: (body) => ipcRenderer.invoke('createProject', body),
  getProjects: () => ipcRenderer.invoke('getProjects'),
  deleteProject: (id) => ipcRenderer.invoke('deleteProject', id),

  // todo apis
  createTodo: ({ projectId, body }) => ipcRenderer.invoke('createTodo', { projectId, body }),
  getTodos: (projectId) => ipcRenderer.invoke('getTodos', projectId),
  deleteTodo: ({ id, projectId }) => ipcRenderer.invoke('deleteTodo', { id, projectId }),
  deleteTodos: (projectId) => ipcRenderer.invoke('deleteTodos', projectId),
  updateTodoStatus: ({ id, projectId }) => ipcRenderer.invoke('updateTodoStatus', { id, projectId })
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
