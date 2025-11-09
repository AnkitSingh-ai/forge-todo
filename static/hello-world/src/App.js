import React, { useEffect, useState, useRef } from 'react';

const STORAGE_KEY = 'custom_todos_v1';

function useLocalTodos() {
  const [todos, setTodos] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Failed to read todos from storage', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      console.error('Failed to write todos to storage', e);
    }
  }, [todos]);

  return [todos, setTodos];
}

function TodoItem({ todo, onEdit, onDelete, onToggle }) {
  return (
    <li className="flex items-center justify-between bg-white shadow-sm rounded p-3">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onToggle(todo.id)}
          className="mt-1 h-4 w-4"
        />
        <div>
          <div className={"text-sm " + (todo.done ? 'line-through text-gray-400' : 'text-gray-800')}>{todo.text}</div>
          {todo.note && <div className="text-xs text-gray-500">{todo.note}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => onEdit(todo)} className="text-indigo-600 hover:text-indigo-800">Edit</button>
        <button onClick={() => onDelete(todo.id)} className="text-red-600 hover:text-red-800">Delete</button>
      </div>
    </li>
  );
}

export default function App() {
  const [todos, setTodos] = useLocalTodos();
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(null);
  const inputRef = useRef(null);

  function addTodo() {
    if (!text.trim()) return;
    const newTodo = {
      id: Date.now().toString(),
      text: text.trim(),
      note: note.trim(),
      done: false,
    };
    setTodos([newTodo, ...todos]);
    setText('');
    setNote('');
    inputRef.current?.focus();
  }

  function startEdit(todo) {
    setEditing(todo);
    setText(todo.text);
    setNote(todo.note || '');
    inputRef.current?.focus();
  }

  function saveEdit() {
    if (!editing) return;
    setTodos(todos.map(t => t.id === editing.id ? { ...t, text: text.trim(), note: note.trim() } : t));
    setEditing(null);
    setText('');
    setNote('');
  }

  function cancelEdit() {
    setEditing(null);
    setText('');
    setNote('');
  }

  function deleteTodo(id) {
    setTodos(todos.filter(t => t.id !== id));
  }

  function toggleTodo(id) {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  return (
    <div className="min-h-screen flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-2xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Todo — Tailwind UI</h1>
          <p className="text-sm text-gray-500">Create, edit and delete todos. Stored in your browser.</p>
        </header>

        <section className="mb-6 bg-white p-4 rounded shadow">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="What do you need to do?"
              className="flex-1 p-2 border rounded todo-input"
            />
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Optional note"
              className="w-56 p-2 border rounded todo-input"
            />
            {editing ? (
              <div className="flex gap-2">
                <button onClick={saveEdit} className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
                <button onClick={cancelEdit} className="px-4 py-2 border rounded">Cancel</button>
              </div>
            ) : (
              <button onClick={addTodo} className="px-4 py-2 bg-indigo-600 text-white rounded">Add</button>
            )}
          </div>
        </section>

        <section>
          {todos.length === 0 ? (
            <div className="text-center text-gray-500">No todos yet — add your first task.</div>
          ) : (
            <ul className="space-y-3">
              {todos.map(todo => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onEdit={startEdit}
                  onDelete={deleteTodo}
                  onToggle={toggleTodo}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
