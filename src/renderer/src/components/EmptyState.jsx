export default function EmptyState({ title, hint }) {
  return (
    <div className="empty">
      <div className="empty__mark" aria-hidden="true" />
      <h3>{title}</h3>
      <p>{hint}</p>
    </div>
  );
}