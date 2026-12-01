/* eslint-disable react/prop-types */
import { useState } from 'react'
import Button from './Button'
import { CalendarIcon, ClockIcon, PlusIcon } from './Icons'

export default function TodoInput({ onAdd }) {
  const [text, setText] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    onAdd({
      content,
      start: start || null,
      end: end || null
    })
    setText('')
    setStart('')
    setEnd('')
  }

  return (
    <form className="todo-form" onSubmit={submit}>
      <div className="input">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing in this project?"
          aria-label="New task"
          maxLength={120}
        />
        <Button type="submit" disabled={!text.trim()}>
          <span className="btn__inner">
            <PlusIcon className="icon-xs" />
            Add task
          </span>
        </Button>
      </div>

      <div className="todo-form__dates">
        <label className="date-pill">
          <CalendarIcon className="icon-xs" />
          <span>Start</span>
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            aria-label="Task start time"
          />
        </label>

        <label className="date-pill">
          <ClockIcon className="icon-xs" />
          <span>Deadline</span>
          <input
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            aria-label="Task deadline"
          />
        </label>
      </div>
    </form>
  )
}
