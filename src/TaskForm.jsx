import { useState } from 'react';

const EMPTY = { title: '', description: '', priority: 'medium', dueDate: '' };

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    onSubmit({ ...form, title, description: form.description.trim() });
    if (!initial) setForm(EMPTY);
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <label>
        Title
        <input value={form.title} onChange={set('title')} placeholder="What needs to be done?" required />
      </label>
      <label>
        Description
        <textarea value={form.description} onChange={set('description')} rows={2} />
      </label>
      <div className="row">
        <label>
          Priority
          <select value={form.priority} onChange={set('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>
          Due date
          <input type="date" value={form.dueDate} onChange={set('dueDate')} />
        </label>
      </div>
      <div className="row actions">
        <button type="submit" className="primary">{initial ? 'Save' : 'Add task'}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
