/* eslint-disable react/prop-types */
export default function ProgressRing({
  done,
  total,
  size = 120,
  stroke = 10,
  variant = 'default',
  label = ''
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = total ? done / total : 0

  return (
    <div className="ring-wrap">
      <div
        className={`ring ${variant === 'danger' ? 'ring--danger' : ''}`}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size}>
          <circle className="ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
          <circle
            className="ring__bar"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
          />
        </svg>
        <div className="ring__label">
          <strong>{done}</strong>
          <span>of {total}</span>
        </div>
      </div>
      {label && (
        <span className={`ring-wrap__caption ${variant === 'danger' ? 'is-danger' : ''}`}>
          {label}
        </span>
      )}
    </div>
  )
}
