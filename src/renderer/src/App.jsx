import { useEffect, useState } from 'react'
import Button from './components/Button'
import EmptyState from './components/EmptyState'
import FilterTabs from './components/FilterTabs'
import { AlertIcon, CalendarIcon, ClockIcon, FolderIcon, PlusIcon } from './components/Icons'
import ProgressRing from './components/ProgressRing'
import ProjectModal from './components/ProjectModal'
import ProjectTabs from './components/ProjectTabs'
import TodoInput from './components/TodoInput'
import TodoItem from './components/TodoItem'
import { formatShortDateTime, getProjectTimeInfo, getTodoTimeInfo } from './utils/timeUtils'

export default function App() {
  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [filter, setFilter] = useState('all')
  const [todos, setTodos] = useState([])
  const [totalCompletedItems, setTotalCompletedItems] = useState(0)
  const [totalItems, setTotalItems] = useState(0)
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  async function loadProjects(preferredId = null) {
    const res = await window.api.getProjects()
    const list = res?.projects ?? []
    setProjects(list)

    if (list.length === 0) {
      setActiveProjectId(null)
      setTodos([])
      setTotalItems(0)
      setTotalCompletedItems(0)
      return
    }

    setActiveProjectId((current) => {
      if (preferredId && list.some((p) => p.id === preferredId)) return preferredId
      if (current && list.some((p) => p.id === current)) return current
      return list[0].id
    })
  }

  async function loadTodos(projectId) {
    if (!projectId) {
      setTodos([])
      setTotalItems(0)
      setTotalCompletedItems(0)
      return
    }
    const res = await window.api.getTodos(projectId)
    setTodos(res?.todos ?? [])
    setTotalCompletedItems(res?.totalCompletedItems ?? 0)
    setTotalItems(res?.totalItems ?? 0)
  }

  useEffect(() => {
    let active = true
    window.api.getProjects().then((res) => {
      if (!active) return
      const list = res?.projects ?? []
      setProjects(list)
      setActiveProjectId((current) => {
        if (list.length === 0) return null
        if (current && list.some((p) => p.id === current)) return current
        return list[0].id
      })
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!activeProjectId) return undefined

    window.api.getTodos(activeProjectId).then((res) => {
      if (!active) return
      setTodos(res?.todos ?? [])
      setTotalCompletedItems(res?.totalCompletedItems ?? 0)
      setTotalItems(res?.totalItems ?? 0)
    })
    return () => {
      active = false
    }
  }, [activeProjectId])

  async function handleCreateProject(body) {
    const res = await window.api.createProject(body)
    if (res?.success) {
      await loadProjects(res.id)
    }
    return res
  }

  async function handleDeleteProject(projectId) {
    await window.api.deleteProject(projectId)
    await loadProjects()
  }

  async function addTodo(body) {
    if (!activeProjectId) return
    await window.api.createTodo({ projectId: activeProjectId, body })
    await loadTodos(activeProjectId)
  }

  async function removeTodo(id) {
    if (!activeProjectId) return
    await window.api.deleteTodo({ id, projectId: activeProjectId })
    await loadTodos(activeProjectId)
  }

  async function clearDoneTodos() {
    if (!activeProjectId) return
    await window.api.deleteTodos(activeProjectId)
    await loadTodos(activeProjectId)
  }

  async function toggleTodo(id) {
    if (!activeProjectId) return
    await window.api.updateTodoStatus({ id, projectId: activeProjectId })
    await loadTodos(activeProjectId)
  }

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null
  const isProjectCompleted = totalItems > 0 && totalCompletedItems === totalItems
  const projectTime = getProjectTimeInfo(activeProject, nowMs, isProjectCompleted)
  const hasProjectDanger = Boolean(activeProject && projectTime.warningMessage)
  const dangerItemsCount = todos.filter((t) => {
    if (t.isCompleted) return false
    const info = getTodoTimeInfo(t, nowMs)
    return info.isOverdue || info.isLowTime
  }).length

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.isCompleted : !t.isCompleted
  )

  const filters = [
    { value: 'all', label: 'All', count: totalItems },
    { value: 'active', label: 'To do', count: totalItems - totalCompletedItems },
    { value: 'done', label: 'Done', count: totalCompletedItems }
  ]

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  const empty =
    totalItems === 0
      ? { title: 'Nothing planned yet', hint: 'Type a task above and press Add task.' }
      : filter === 'done'
        ? { title: 'No finished tasks', hint: 'Tick a task and it will show up here.' }
        : { title: 'All clear', hint: 'Every task is done. Add another to keep going.' }

  return (
    <main className="app">
      <header className="head">
        <div className="head__left">
          <p className="head__date">{today}</p>
          <h1>
            Your day,
            <br />
            one task at a time.
          </h1>
          <div className="head__actions">
            <Button onClick={() => setIsModalOpen(true)}>
              <span className="btn__inner">
                <PlusIcon className="icon-xs" />
                Create Project
              </span>
            </Button>
          </div>
        </div>

        <div className="head__rings">
          <ProgressRing done={totalCompletedItems} total={totalItems} label="Completed" />
          <ProgressRing
            done={dangerItemsCount}
            total={totalItems}
            variant="danger"
            label="Low Time"
          />
        </div>
      </header>

      {projects.length === 0 ? (
        <section className="folder-empty">
          <EmptyState
            title="No project folders yet"
            hint="Create your first project to organize tasks and track deadlines."
          />
          <div className="folder-empty__cta">
            <Button onClick={() => setIsModalOpen(true)}>
              <span className="btn__inner">
                <FolderIcon className="icon-sm" />
                Create Project
              </span>
            </Button>
          </div>
        </section>
      ) : (
        <section className="workspace">
          <ProjectTabs
            projects={projects}
            activeProjectId={activeProjectId}
            onSelect={(id) => {
              setActiveProjectId(id)
              setFilter('all')
            }}
            onDelete={handleDeleteProject}
            nowMs={nowMs}
            activeProjectCompleted={isProjectCompleted}
          />

          {activeProject && (
            <div className={`folder-panel ${hasProjectDanger ? 'folder-panel--danger' : ''}`}>
              <div className="project-summary">
                <div className="project-summary__title">
                  <FolderIcon className="icon-md project-summary__icon" />
                  <div>
                    <h2>{activeProject.name}</h2>
                    <p className="project-summary__dates">
                      <CalendarIcon className="icon-xs" />
                      <span>
                        {formatShortDateTime(activeProject.startsFrom)} →{' '}
                        {formatShortDateTime(activeProject.deadline)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="project-summary__stats">
                  <span className="stat-pill">
                    Total: <strong>{projectTime.totalDays}d</strong>
                  </span>
                  <span
                    className={`stat-pill ${hasProjectDanger ? 'stat-pill--danger' : 'stat-pill--blue'}`}
                  >
                    <ClockIcon className="icon-xs" />
                    {isProjectCompleted ? (
                      <strong>All Done</strong>
                    ) : (
                      <strong>
                        {projectTime.isOverdue
                          ? `Overdue (${projectTime.countdownText})`
                          : `${projectTime.remainingDays}d left · ${projectTime.countdownText}`}
                      </strong>
                    )}
                  </span>
                </div>
              </div>

              {hasProjectDanger && (
                <div className="danger-banner" role="alert">
                  <AlertIcon className="icon-sm" />
                  <span>{projectTime.warningMessage}</span>
                </div>
              )}

              <TodoInput onAdd={addTodo} />
              <FilterTabs options={filters} value={filter} onChange={setFilter} />

              <ul className="list">
                {visible.map((t) => (
                  <TodoItem
                    key={t.id}
                    todo={t}
                    nowMs={nowMs}
                    onToggle={toggleTodo}
                    onRemove={removeTodo}
                  />
                ))}
              </ul>

              {visible.length === 0 && <EmptyState {...empty} />}

              {totalCompletedItems > 0 && (
                <footer className="foot">
                  <Button variant="ghost" onClick={clearDoneTodos}>
                    Clear {totalCompletedItems} finished
                  </Button>
                </footer>
              )}
            </div>
          )}
        </section>
      )}

      {isModalOpen && (
        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateProject}
        />
      )}
    </main>
  )
}
