const SECOND_MS = 1000
const MINUTE_MS = 60 * SECOND_MS
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const LOW_TIME_THRESHOLD_MS = DAY_MS

export function toLocalDateTimeInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatShortDateTime(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatCountdownParts(diffMs) {
  const abs = Math.max(0, Math.abs(diffMs))
  const days = Math.floor(abs / DAY_MS)
  const hours = Math.floor((abs % DAY_MS) / HOUR_MS)
  const minutes = Math.floor((abs % HOUR_MS) / MINUTE_MS)
  const seconds = Math.floor((abs % MINUTE_MS) / SECOND_MS)
  const pad = (n) => String(n).padStart(2, '0')
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  return {
    days,
    hours,
    minutes,
    seconds,
    clock,
    text: days > 0 ? `${days}d ${clock}` : clock
  }
}

export function getTodoTimeInfo(todo, nowMs) {
  if (!todo?.end) {
    return {
      hasDeadline: false,
      isOverdue: false,
      isLowTime: false,
      countdownText: '',
      remainingDaysText: '',
      warningMessage: ''
    }
  }

  const endMs = new Date(todo.end).getTime()
  if (Number.isNaN(endMs)) {
    return {
      hasDeadline: false,
      isOverdue: false,
      isLowTime: false,
      countdownText: '',
      remainingDaysText: '',
      warningMessage: ''
    }
  }

  const diffMs = endMs - nowMs
  const isOverdue = diffMs <= 0
  const isLowTime = !isOverdue && diffMs <= LOW_TIME_THRESHOLD_MS
  const parts = formatCountdownParts(diffMs)

  let warningMessage = ''
  if (!todo.isCompleted) {
    if (isOverdue) {
      warningMessage = `Overdue by ${parts.text} — complete this task immediately.`
    } else if (isLowTime) {
      warningMessage = `Low time remaining (${parts.text}) — finish soon!`
    }
  }

  const remainingDaysText = isOverdue
    ? `Overdue (${parts.days}d)`
    : `${parts.days}d ${parts.hours}h left`

  return {
    hasDeadline: true,
    isOverdue,
    isLowTime,
    countdownText: isOverdue ? `-${parts.text}` : parts.text,
    remainingDaysText,
    warningMessage
  }
}

export function getProjectTimeInfo(project, nowMs, isProjectCompleted = false) {
  if (!project) {
    return {
      totalDays: 0,
      remainingDays: 0,
      isOverdue: false,
      isLowTime: false,
      isNotStarted: false,
      countdownText: '',
      statusLabel: '',
      warningMessage: ''
    }
  }

  const startMs = new Date(project.startsFrom).getTime()
  const endMs = new Date(project.deadline).getTime()

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return {
      totalDays: 0,
      remainingDays: 0,
      isOverdue: false,
      isLowTime: false,
      isNotStarted: false,
      countdownText: '',
      statusLabel: 'Invalid dates',
      warningMessage: ''
    }
  }

  const totalDays = Math.max(1, Math.ceil((endMs - startMs) / DAY_MS))
  const diffMs = endMs - nowMs
  const isNotStarted = nowMs < startMs
  const isOverdue = diffMs <= 0
  const lowThreshold = Math.min(LOW_TIME_THRESHOLD_MS, Math.max(HOUR_MS, (endMs - startMs) * 0.2))
  const isLowTime = !isOverdue && diffMs <= lowThreshold
  const parts = formatCountdownParts(diffMs)
  const remainingDays = isOverdue ? 0 : Math.ceil(diffMs / DAY_MS)

  let statusLabel = `${remainingDays}d left`
  if (isProjectCompleted) {
    statusLabel = 'Completed'
  } else if (isOverdue) {
    statusLabel = `Overdue ${parts.days}d`
  } else if (parts.days === 0) {
    statusLabel = `${parts.hours}h ${parts.minutes}m left`
  }

  let warningMessage = ''
  if (!isProjectCompleted) {
    if (isOverdue) {
      warningMessage = `Danger: Project deadline passed (${parts.text} ago) and tasks are still incomplete.`
    } else if (isLowTime) {
      warningMessage = `Warning: Less than ${parts.days > 0 ? `${parts.days}d ` : ''}${parts.hours}h ${parts.minutes}m left before project deadline!`
    }
  }

  return {
    totalDays,
    remainingDays,
    isOverdue,
    isLowTime,
    isNotStarted,
    countdownText: isOverdue ? `-${parts.text}` : parts.text,
    statusLabel,
    warningMessage
  }
}
