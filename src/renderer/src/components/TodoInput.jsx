import { useState } from "react";
import Button from "./Button";

export default function TodoInput({ onAdd }) {
  const [text, setText] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    onAdd(v);
    setText("");
  };

  return (
    <form className="input" onSubmit={submit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What needs doing?"
        aria-label="New task"
        maxLength={120}
      />
      <Button type="submit" disabled={!text.trim()}>Add task</Button>
    </form>
  );
}