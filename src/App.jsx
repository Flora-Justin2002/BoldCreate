import { useMemo, useState } from 'react';
import useLocalStorage from './useLocalStorage.js';
import TaskForm from './TaskForm.jsx';
import TaskItem from './TaskItem.jsx';

const FILTERS = ['all', 'active', 'completed'];
const RANK = { high: 0, medium: 1, low: 2 };

export default function App() {
  const [tasks, setTasks] = useLocalStorage('tasks', []);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('created');

  const addTask = (data) =>
    setTasks([{ id: crypto.randomUUID(), done: false, createdAt: Date.now(), ...data }, ...tasks]);
  const updateTask = (id, data) => setTasks(tasks.map((t) => (t.id === id ? { ...t, ...data } : t)));
  const toggleTask = (id) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));
  const clearCompleted = () => setTasks(tasks.filter((t) => !t.done));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter(
      (t) =>
        (filter === 'all' || (filter === 'completed' ? t.done : !t.done)) &&
        (!q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    );
    const by = {
      created: (a, b) => b.createdAt - a.createdAt,
      priority: (a, b) => RANK[a.priority] - RANK[b.priority],
      due: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
    };
    return [...list].sort(by[sort]);
  }, [tasks, filter, query, sort]);

  const remaining = tasks.filter((t) => !t.done).length;
  const completed = tasks.length - remaining;

  return (
    <main className="app">
      <h1>Task Manager</h1>
      <section className="card">
        <TaskForm onSubmit={addTask} />
      </section>

      <section className="card">
        <div className="toolbar">
          <input
            type="search"
            placeholder="Search tasks…"
            aria-label="Search tasks"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="created">Newest</option>
            <option value="priority">Priority</option>
            <option value="due">Due date</option>
          </select>
        </div>
        <div className="filters" role="group" aria-label="Filter tasks">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? 'active' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="tasks">
            {visible.map((t) => (
              <TaskItem key={t.id} task={t} onToggle={toggleTask} onUpdate={updateTask} onDelete={deleteTask} />
            ))}
          </ul>
        ) : (
          <p className="empty">{tasks.length ? 'No tasks match.' : 'No tasks yet. Add one above!'}</p>
        )}

        <footer>
          <span>{remaining} remaining · {completed} completed</span>
          {completed > 0 && <button onClick={clearCompleted}>Clear completed</button>}
        </footer>
      </section>
    </main>
  );
}
