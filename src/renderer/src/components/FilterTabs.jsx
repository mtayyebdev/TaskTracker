export default function FilterTabs({ options, value, onChange }) {
  const index = options.findIndex((o) => o.value === value);
  return (
    <div className="tabs" role="tablist" style={{ "--count": options.length, "--i": index }}>
      <span className="tabs__pill" />
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          className={`tabs__tab ${o.value === value ? "is-active" : ""}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          <small>{o.count}</small>
        </button>
      ))}
    </div>
  );
}