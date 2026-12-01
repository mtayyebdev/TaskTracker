/* eslint-disable react/prop-types */
import { AlertIcon, CloseIcon, FolderIcon } from './Icons'
import { getProjectTimeInfo } from '../utils/timeUtils'

export default function ProjectTabs({
  projects,
  activeProjectId,
  onSelect,
  onDelete,
  nowMs,
  activeProjectCompleted
}) {
  if (!projects.length) return null

  return (
    <div className="folder-tabs" role="tablist" aria-label="Project folders">
      {projects.map((project) => {
        const isActive = project.id === activeProjectId
        const isCompleted = isActive ? activeProjectCompleted : false
        const timeInfo = getProjectTimeInfo(project, nowMs, isCompleted)
        const hasDanger = Boolean(timeInfo.warningMessage)

        return (
          <div
            key={project.id}
            className={`folder-tab ${isActive ? 'is-active' : ''} ${hasDanger ? 'is-danger' : ''}`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              className="folder-tab__btn"
              onClick={() => onSelect(project.id)}
              title={`${project.name} (${timeInfo.totalDays}d total — ${timeInfo.statusLabel})`}
            >
              <FolderIcon className="icon-sm folder-tab__icon" />
              <span className="folder-tab__name">{project.name}</span>
              <span className={`folder-tab__meta ${hasDanger ? 'folder-tab__meta--danger' : ''}`}>
                {hasDanger && <AlertIcon className="icon-xs" />}
                {timeInfo.statusLabel}
              </span>
            </button>
            <button
              type="button"
              className="folder-tab__delete"
              aria-label={`Delete project "${project.name}"`}
              title={`Delete "${project.name}"`}
              onClick={(e) => {
                e.stopPropagation()
                onDelete(project.id)
              }}
            >
              <CloseIcon className="icon-xs" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
