import { useState } from 'react';
import TaskForm from './TaskForm.jsx';

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const overdue = !task.done && task.dueDate && task.dueDate < new Date().toLocaleDateString('en-CA');

  if (editing) {
    return (
      <li className="task">
        <TaskForm
          initial={task}
          onSubmit={(data) => {
            onUpdate(task.id, data);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={`task${task.done ? ' done' : ''}`}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task.id)}
        aria-label={`Mark "${task.title}" as ${task.done ? 'active' : 'completed'}`}
      />
      <div className="body">
        <div className="title">{task.title}</div>
        {task.description && <div className="desc">{task.description}</div>}
        <div className="meta">
          <span className={`badge ${task.priority}`}>{task.priority}</span>
          {task.dueDate && <span className={overdue ? 'overdue' : ''}>Due {task.dueDate}{overdue ? ' (overdue)' : ''}</span>}
        </div>
      </div>
      <div className="buttons">
        <button onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </li>
  );
}
