import { useEffect, useState } from 'react';
import './App.css';

const DEFAULT_DUE_DATE = '2026-08-28';

function getCurrentDateTimeString() {
  const now = new Date();
  return now.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDueDateDisplay(dateStr) {
  if (!dateStr) return '28 Aug 2026';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseRouteFromHash() {
  const rawHash = window.location.hash || '#/dashboard';
  const cleaned = rawHash.replace(/^#/, '');
  const [pathPart, queryPart] = cleaned.split('?');
  const searchParams = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0 || segments[0] === 'dashboard') {
    return { page: 'dashboard', taskId: null, searchParams };
  }
  if (segments[0] === 'tasks' && segments[1]) {
    return { page: 'task-details', taskId: segments[1], searchParams };
  }
  if (segments[0] === 'tasks') {
    return { page: 'tasks', taskId: null, searchParams };
  }
  if (segments[0] === 'add-task') {
    return { page: 'add-task', taskId: null, searchParams };
  }
  if (segments[0] === 'completed') {
    return { page: 'completed', taskId: null, searchParams };
  }

  return { page: 'dashboard', taskId: null, searchParams };
}

const initialTasks = [
  {
    id: '101',
    header: 'Submit React Routing Assignment',
    description: 'Complete all pages, URL parameters, and basic protected route checks.',
    priority: 'High',
    category: 'Academic',
    raisedAt: '10 Aug 2026, 10:30:00',
    dueDate: DEFAULT_DUE_DATE,
    status: 'Pending',
  },
  {
    id: '102',
    header: 'Prepare Lab Viva Notes',
    description: 'Review state management, props, and API fetch concepts for viva.',
    priority: 'Medium',
    category: 'Academic',
    raisedAt: '12 Aug 2026, 04:15:00',
    dueDate: DEFAULT_DUE_DATE,
    status: 'Raised',
  },
  {
    id: '103',
    header: 'Buy Stationery & Notebooks',
    description: 'Pick up ruled sheets and pens for upcoming submissions.',
    priority: 'Low',
    category: 'Personal',
    raisedAt: '05 Aug 2026, 09:00:00',
    dueDate: DEFAULT_DUE_DATE,
    status: 'Closed',
  },
];

const emptyForm = {
  header: '',
  description: '',
  priority: 'Medium',
  category: 'Academic',
  dueDate: DEFAULT_DUE_DATE,
  status: 'Raised',
};

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [route, setRoute] = useState(() => parseRouteFromHash());
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [formData, setFormData] = useState(emptyForm);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formError, setFormError] = useState('');

  // Filter states synced with URL search params
  const [statusFilter, setStatusFilter] = useState(
    () => parseRouteFromHash().searchParams.get('status') || 'All'
  );
  const [categoryFilter, setCategoryFilter] = useState(
    () => parseRouteFromHash().searchParams.get('category') || 'All'
  );
  const [priorityFilter, setPriorityFilter] = useState(
    () => parseRouteFromHash().searchParams.get('priority') || 'All'
  );

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }

    const handleHashChange = () => {
      const nextRoute = parseRouteFromHash();
      setRoute(nextRoute);
      setStatusFilter(nextRoute.searchParams.get('status') || 'All');
      setCategoryFilter(nextRoute.searchParams.get('category') || 'All');
      setPriorityFilter(nextRoute.searchParams.get('priority') || 'All');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (hashPath) => {
    window.location.hash = hashPath;
  };

  const updateTasksUrlParams = (nextStatus, nextCategory, nextPriority) => {
    const params = new URLSearchParams();
    if (nextStatus && nextStatus !== 'All') params.set('status', nextStatus);
    if (nextCategory && nextCategory !== 'All') params.set('category', nextCategory);
    if (nextPriority && nextPriority !== 'All') params.set('priority', nextPriority);
    const queryStr = params.toString();
    navigateTo(queryStr ? `#/tasks?${queryStr}` : '#/tasks');
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateOrUpdateTask = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setFormError('Access denied: Please unlock Protected Route first.');
      return;
    }

    if (!formData.header.trim() || !formData.description.trim()) {
      setFormError('Please enter both Task Header and Task Description.');
      return;
    }

    setFormError('');

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTaskId
            ? {
                ...item,
                header: formData.header.trim(),
                description: formData.description.trim(),
                priority: formData.priority,
                category: formData.category,
                dueDate: formData.dueDate || DEFAULT_DUE_DATE,
                status: formData.status,
              }
            : item
        )
      );
      const targetId = editingTaskId;
      setEditingTaskId(null);
      setFormData(emptyForm);
      navigateTo(`#/tasks/${targetId}`);
      return;
    }

    const newTask = {
      id: String(Date.now()),
      header: formData.header.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      category: formData.category,
      raisedAt: getCurrentDateTimeString(),
      dueDate: formData.dueDate || DEFAULT_DUE_DATE,
      status: formData.status,
    };

    setTasks((prev) => [newTask, ...prev]);
    setFormData(emptyForm);
    navigateTo('#/tasks');
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task.id);
    setFormData({
      header: task.header,
      description: task.description,
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate || DEFAULT_DUE_DATE,
      status: task.status,
    });
    setFormError('');
    navigateTo('#/add-task');
  };

  const handleMarkCompleted = (id) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'Closed' } : item))
    );
  };

  const handleStatusChange = (id, newStatus) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (route.page === 'task-details' && route.taskId === id) {
      navigateTo('#/tasks');
    }
  };

  // Protected Route Guard for Add Task
  const renderProtectedAddTask = () => {
    if (!isAuthenticated) {
      return (
        <section className="panel-card protected-box">
          <h2>Protected Route</h2>
          <p>
            Adding or editing tasks is protected. Enable access below to open the
            Add Task page.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsAuthenticated(true)}
          >
            Unlock Protected Route
          </button>
        </section>
      );
    }

    return (
      <section className="panel-card">
        <h2>{editingTaskId ? 'Update Task' : 'Add New Task'}</h2>
        <p className="helper-note">
          Raised Date &amp; Time is picked automatically; default Due Date is 28 Aug
          2026.
        </p>

        {formError && <p className="error-text">{formError}</p>}

        <form onSubmit={handleCreateOrUpdateTask} className="task-form">
          <div className="form-row">
            <label htmlFor="header">Task Header</label>
            <input
              id="header"
              name="header"
              type="text"
              placeholder="Enter task title"
              value={formData.header}
              onChange={handleFormChange}
            />
          </div>

          <div className="form-row">
            <label htmlFor="description">Task Description</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              placeholder="Enter task details"
              value={formData.description}
              onChange={handleFormChange}
            />
          </div>

          <div className="form-grid-3">
            <div className="form-row">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleFormChange}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="form-row">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleFormChange}
              >
                <option value="Academic">Academic</option>
                <option value="Personal">Personal</option>
              </select>
            </div>

            <div className="form-row">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleFormChange}
              >
                <option value="Raised">Raised</option>
                <option value="Pending">Pending</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="dueDate">Due Date</label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleFormChange}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingTaskId ? 'Save Changes' : 'Create Task'}
            </button>
            {editingTaskId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingTaskId(null);
                  setFormData(emptyForm);
                  navigateTo('#/tasks');
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>
    );
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'All' || task.category === categoryFilter;
    const matchesPriority =
      priorityFilter === 'All' || task.priority === priorityFilter;
    return matchesStatus && matchesCategory && matchesPriority;
  });

  const completedTasks = tasks.filter((t) => t.status === 'Closed');
  const activeCount = tasks.filter((t) => t.status !== 'Closed').length;
  const selectedTask = tasks.find((t) => t.id === route.taskId);

  return (
    <div className="tm-app">
      <header className="tm-header">
        <div className="tm-brand">
          <h1>Task Manager</h1>
          <span className="route-badge">
            Route: {window.location.hash || '#/dashboard'}
          </span>
        </div>

        <nav className="tm-nav" aria-label="Primary Navigation">
          <button
            type="button"
            className={route.page === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('#/dashboard')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={route.page === 'tasks' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('#/tasks')}
          >
            Tasks ({tasks.length})
          </button>
          <button
            type="button"
            className={route.page === 'add-task' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => {
              setEditingTaskId(null);
              setFormData(emptyForm);
              navigateTo('#/add-task');
            }}
          >
            Add Task
          </button>
          <button
            type="button"
            className={route.page === 'completed' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('#/completed')}
          >
            Completed Tasks ({completedTasks.length})
          </button>
          <button
            type="button"
            className={isAuthenticated ? 'auth-btn unlocked' : 'auth-btn locked'}
            onClick={() => setIsAuthenticated((prev) => !prev)}
          >
            {isAuthenticated ? 'Auth: Unlocked' : 'Auth: Locked'}
          </button>
        </nav>
      </header>

      <main className="tm-main">
        {/* Page 1: Dashboard */}
        {route.page === 'dashboard' && (
          <section className="panel-card">
            <h2>Dashboard</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <span>Total Tasks</span>
                <strong>{tasks.length}</strong>
              </div>
              <div className="stat-card">
                <span>Active (Raised / Pending)</span>
                <strong>{activeCount}</strong>
              </div>
              <div className="stat-card">
                <span>Completed (Closed)</span>
                <strong>{completedTasks.length}</strong>
              </div>
            </div>

            <div className="recent-block">
              <h3>Recent Tasks</h3>
              <div className="task-list">
                {tasks.map((task) => (
                  <div key={task.id} className="task-item-card">
                    <div className="task-item-head">
                      <div>
                        <h4>{task.header}</h4>
                        <span className="meta-line">
                          {task.category} • Priority: {task.priority} • Due:{' '}
                          {formatDueDateDisplay(task.dueDate)}
                        </span>
                      </div>
                      <span className={`status-pill st-${task.status.toLowerCase()}`}>
                        {task.status}
                      </span>
                    </div>
                    <p className="task-desc">{task.description}</p>
                    <div className="task-actions">
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => navigateTo(`#/tasks/${task.id}`)}
                      >
                        View Details (ID: {task.id})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Page 2: Tasks (with Filter & URL Query Params) */}
        {route.page === 'tasks' && (
          <section className="panel-card">
            <h2>All Tasks</h2>

            <div className="filters-bar">
              <div className="filter-item">
                <label htmlFor="filter-status">Status</label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setStatusFilter(next);
                    updateTasksUrlParams(next, categoryFilter, priorityFilter);
                  }}
                >
                  <option value="All">All</option>
                  <option value="Raised">Raised</option>
                  <option value="Pending">Pending</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="filter-item">
                <label htmlFor="filter-category">Category</label>
                <select
                  id="filter-category"
                  value={categoryFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCategoryFilter(next);
                    updateTasksUrlParams(statusFilter, next, priorityFilter);
                  }}
                >
                  <option value="All">All</option>
                  <option value="Academic">Academic</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div className="filter-item">
                <label htmlFor="filter-priority">Priority</label>
                <select
                  id="filter-priority"
                  value={priorityFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPriorityFilter(next);
                    updateTasksUrlParams(statusFilter, categoryFilter, next);
                  }}
                >
                  <option value="All">All</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <p className="empty-msg">No tasks match the selected filters.</p>
            ) : (
              <div className="task-list">
                {filteredTasks.map((task) => (
                  <div key={task.id} className="task-item-card">
                    <div className="task-item-head">
                      <div>
                        <h4>{task.header}</h4>
                        <span className="meta-line">
                          Category: {task.category} | Priority: {task.priority} |
                          Raised: {task.raisedAt} | Due:{' '}
                          {formatDueDateDisplay(task.dueDate)}
                        </span>
                      </div>
                      <span className={`status-pill st-${task.status.toLowerCase()}`}>
                        {task.status}
                      </span>
                    </div>

                    <p className="task-desc">{task.description}</p>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => navigateTo(`#/tasks/${task.id}`)}
                      >
                        Task Details
                      </button>

                      <select
                        aria-label={`Change status for ${task.header}`}
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value)
                        }
                        className="mini-select"
                      >
                        <option value="Raised">Raised</option>
                        <option value="Pending">Pending</option>
                        <option value="Closed">Closed</option>
                      </select>

                      {task.status !== 'Closed' && (
                        <button
                          type="button"
                          className="btn-complete"
                          onClick={() => handleMarkCompleted(task.id)}
                        >
                          Complete
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => handleStartEdit(task)}
                      >
                        Update
                      </button>

                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Page 3: Add Task (Protected Route) */}
        {route.page === 'add-task' && renderProtectedAddTask()}

        {/* Page 4: Task Details (Dynamic URL Parameter :taskId) */}
        {route.page === 'task-details' && (
          <section className="panel-card">
            <div className="details-top">
              <h2>Task Details</h2>
              <span className="param-tag">URL Param ID: {route.taskId}</span>
            </div>

            {!selectedTask ? (
              <div className="empty-msg">
                <p>Task with ID &ldquo;{route.taskId}&rdquo; was not found.</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigateTo('#/tasks')}
                >
                  Back to Tasks
                </button>
              </div>
            ) : (
              <div className="detail-box">
                <h3>{selectedTask.header}</h3>
                <p className="detail-desc">{selectedTask.description}</p>

                <div className="detail-meta-grid">
                  <p><strong>Task ID:</strong> {selectedTask.id}</p>
                  <p><strong>Priority:</strong> {selectedTask.priority}</p>
                  <p><strong>Category:</strong> {selectedTask.category}</p>
                  <p><strong>Status:</strong> {selectedTask.status}</p>
                  <p><strong>Raised Date &amp; Time:</strong> {selectedTask.raisedAt}</p>
                  <p>
                    <strong>Due Date:</strong>{' '}
                    {formatDueDateDisplay(selectedTask.dueDate)}
                  </p>
                </div>

                <div className="task-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => navigateTo('#/tasks')}
                  >
                    ← Back to Tasks
                  </button>
                  {selectedTask.status !== 'Closed' && (
                    <button
                      type="button"
                      className="btn-complete"
                      onClick={() => handleMarkCompleted(selectedTask.id)}
                    >
                      Mark Completed
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-edit"
                    onClick={() => handleStartEdit(selectedTask)}
                  >
                    Edit Task
                  </button>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDeleteTask(selectedTask.id)}
                  >
                    Delete Task
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Page 5: Completed Tasks */}
        {route.page === 'completed' && (
          <section className="panel-card">
            <h2>Completed Tasks</h2>
            {completedTasks.length === 0 ? (
              <p className="empty-msg">No completed tasks yet.</p>
            ) : (
              <div className="task-list">
                {completedTasks.map((task) => (
                  <div key={task.id} className="task-item-card">
                    <div className="task-item-head">
                      <div>
                        <h4>{task.header}</h4>
                        <span className="meta-line">
                          Category: {task.category} | Priority: {task.priority} |
                          Due: {formatDueDateDisplay(task.dueDate)}
                        </span>
                      </div>
                      <span className="status-pill st-closed">{task.status}</span>
                    </div>
                    <p className="task-desc">{task.description}</p>
                    <div className="task-actions">
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => navigateTo(`#/tasks/${task.id}`)}
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleStatusChange(task.id, 'Pending')}
                      >
                        Reopen (Pending)
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;