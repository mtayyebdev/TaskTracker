import { useState } from "react";
import Checkbox from "./Checkbox";

export default function TodoItem({ todo, onToggle, onRemove }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <li
      className={`item ${leaving ? "item--leaving" : ""} ${todo.isCompleted ? "item--done" : ""}`}
      onTransitionEnd={(e) => {
        if (leaving && e.propertyName === "grid-template-rows") onRemove(todo.id);
      }}
    >
      <div className="item__inner">
        <div className="item__row">
          <Checkbox checked={todo.isCompleted} onChange={() => onToggle(todo.id)} label={`Mark "${todo.content}" as done`} />
          <span className="item__text">{todo.content}</span>
          <span className="item__text">{todo.createdAt}</span>
          <button className="item__delete" aria-label={`Delete "${todo.content}"`} onClick={() => setLeaving(true)}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
    </li>
  );
}