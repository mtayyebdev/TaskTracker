import { useState, useEffect } from "react";
import ProgressRing from "./components/ProgressRing";
import TodoInput from "./components/TodoInput";
import FilterTabs from "./components/FilterTabs";
import TodoItem from "./components/TodoItem";
import EmptyState from "./components/EmptyState";
import Button from "./components/Button";

export default function App() {
  const [filter, setFilter] = useState("all");
  const [isChanged, setisChanged] = useState(true)
  const [todos, settodos] = useState([]);
  const [totalCompletedItems, settotalCompletedItems] = useState(0);
  const [totalItems, settotalItems] = useState(0);

  const visible = todos?.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.isCompleted : !t.isCompleted
  );

  const filters = [
    { value: "all", label: "All", count: totalItems },
    { value: "active", label: "To do", count: totalItems - totalCompletedItems },
    { value: "done", label: "Done", count: totalCompletedItems },
  ];

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  async function addTodo(text) {
    console.log(text);
    
    await window.api.createTodo(text);
    setisChanged(!isChanged)
  }

  async function removeTodo(id) {
    await window.api.deleteTodo(id);
    setisChanged(!isChanged)
  }

  async function clearDoneTodos() {
    await window.api.deleteTodos();
    setisChanged(!isChanged)
  }

  async function toggleTodo(id) {
    await window.api.updateTodoStatus(id);
    setisChanged(!isChanged)
  }

  async function getAllTodos() {
    const { todos, totalCompletedItems, totalItems } = await window.api.getTodos();
    settodos(todos);
    settotalCompletedItems(totalCompletedItems);
    settotalItems(totalItems);
  }

  useEffect(() => {
    getAllTodos()
  }, [isChanged])

  const empty =
    totalItems === 0
      ? { title: "Nothing planned yet", hint: "Type a task above and press Add task." }
      : filter === "done"
        ? { title: "No finished tasks", hint: "Tick a task and it will show up here." }
        : { title: "All clear", hint: "Every task is done. Add another to keep going." };

  return (
    <main className="app">
      <header className="head">
        <div>
          <p className="head__date">{today}</p>
          <h1>Your day,<br />one task at a time.</h1>
        </div>
        <ProgressRing done={totalCompletedItems} total={totalItems} />
      </header>

      <TodoInput onAdd={addTodo} />
      <FilterTabs options={filters} value={filter} onChange={setFilter} />

      <ul className="list">
        {visible?.map((t) => (
          <TodoItem key={t.id} todo={t} onToggle={toggleTodo} onRemove={removeTodo} />
        ))}
      </ul>

      {visible?.length === 0 && <EmptyState {...empty} />}

      {totalCompletedItems > 0 && (
        <footer className="foot">
          <Button variant="ghost" onClick={clearDoneTodos}>Clear {totalCompletedItems} finished</Button>
        </footer>
      )}
    </main>
  );
}