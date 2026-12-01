/* eslint-disable react/prop-types */
import { useState } from 'react'
import Checkbox from './Checkbox'
import { AlertIcon, ClockIcon, CloseIcon } from './Icons'
import { formatShortDateTime, getTodoTimeInfo } from '../utils/timeUtils'

export default function TodoItem({ todo, nowMs, onToggle, onRemove }) {
  const [leaving, setLeaving] = useState(false)
  const timeInfo = getTodoTimeInfo(todo, nowMs)
  const isDanger = !todo.isCompleted && (timeInfo.isOverdue || timeInfo.isLowTime)

  return (
    <li
      className={`item ${leaving ? 'item--leaving' : ''} ${todo.isCompleted ? 'item--done' : ''} ${isDanger ? 'item--danger' : ''}`}
      onTransitionEnd={(e) => {
        if (leaving && e.propertyName === 'grid-template-rows') onRemove(todo.id)
      }}
    >
      <div className="item__inner">
        <div className="item__row">
          <Checkbox
            checked={Boolean(todo.isCompleted)}
            onChange={() => onToggle(todo.id)}
            label={`Mark "${todo.content}" as done`}
          />

          <div className="item__body">
            <span className="item__text">{todo.content}</span>

            <div className="item__meta">
              {todo.start && (
                <span className="meta-chip">Start: {formatShortDateTime(todo.start)}</span>
              )}
              {timeInfo.hasDeadline ? (
                <>
                  <span
                    className={`meta-chip ${isDanger ? 'meta-chip--danger' : 'meta-chip--blue'}`}
                  >
                    <ClockIcon className="icon-xs" />
                    {todo.isCompleted
                      ? `Due ${formatShortDateTime(todo.end)}`
                      : `${timeInfo.remainingDaysText} · ${timeInfo.countdownText}`}
                  </span>
                </>
              ) : (
                <span className="meta-chip">Added {todo.createdAt}</span>
              )}
            </div>

            {isDanger && timeInfo.warningMessage && (
              <p className="item__warning" role="alert">
                <AlertIcon className="icon-xs" />
                <span>{timeInfo.warningMessage}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            className="item__delete"
            aria-label={`Delete "${todo.content}"`}
            onClick={() => setLeaving(true)}
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>
      </div>
    </li>
  )
}
