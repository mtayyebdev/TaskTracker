/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react'
import Button from './Button'
import { CloseIcon, FolderIcon } from './Icons'
import { toLocalDateTimeInputValue } from '../utils/timeUtils'

export default function ProjectModal({ isOpen, onClose, onCreate }) {
  const dialogRef = useRef(null)
  const [name, setName] = useState('')
  const [startsFrom, setStartsFrom] = useState(() => toLocalDateTimeInputValue(new Date()))
  const [deadline, setDeadline] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
  )
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Please enter a project name.')
      return
    }
    if (!startsFrom || !deadline) {
      setError('Please select both start and deadline dates.')
      return
    }
    if (new Date(deadline).getTime() <= new Date(startsFrom).getTime()) {
      setError('Deadline must be later than the start date.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const result = await onCreate({
        name: trimmedName,
        startsFrom,
        deadline
      })
      if (result && result.success === false) {
        setError(result.message || 'Could not create project.')
      } else {
        onClose()
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="project-modal-title"
      onCancel={onClose}
      onClick={handleBackdropClick}
    >
      <div className="modal__card">
        <header className="modal__head">
          <div className="modal__title-wrap">
            <span className="modal__icon">
              <FolderIcon className="icon-md" />
            </span>
            <div>
              <h2 id="project-modal-title">Create Project</h2>
              <p className="modal__subtitle">Organize tasks in a dedicated project folder.</p>
            </div>
          </div>
          <button type="button" className="modal__close" aria-label="Close modal" onClick={onClose}>
            <CloseIcon className="icon-sm" />
          </button>
        </header>

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Project name</span>
            <input
              type="text"
              className="field__input"
              placeholder="e.g. Website Redesign"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              autoFocus
            />
          </label>

          <div className="field-grid">
            <label className="field">
              <span className="field__label">Starts from</span>
              <input
                type="datetime-local"
                className="field__input"
                value={startsFrom}
                onChange={(e) => setStartsFrom(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">Deadline</span>
              <input
                type="datetime-local"
                className="field__input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </label>
          </div>

          {error && (
            <p className="modal__error" role="alert">
              {error}
            </p>
          )}

          <div className="modal__actions">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
