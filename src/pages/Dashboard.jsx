
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      setError("");
      const data = await apiRequest("/tasks");

      setTasks(Array.isArray(data) ? data : data.tasks || []);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  function resetForm() {
    setTitle("");
    setDescription("");
    setDueDate("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const taskData = {
      title,
      description,
      dueDate: dueDate || null,
    };

    try {
      if (editingId) {
        await apiRequest(`/tasks/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(taskData),
        });
      } else {
        await apiRequest("/tasks", {
          method: "POST",
          body: JSON.stringify(taskData),
        });
      }

      resetForm();
      await loadTasks();
    } catch (err) {
      setError(err.message || "Unable to save task.");
    }
  }

  function handleEdit(task) {
    setEditingId(task._id);
    setTitle(task.title || "");
    setDescription(task.description || "");
    setDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    );

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await apiRequest(`/tasks/${id}`, {
        method: "DELETE",
      });

      await loadTasks();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  }

  async function handleToggle(task) {
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({
          isCompleted: !task.isCompleted,
        }),
      });

      await loadTasks();
    } catch (err) {
      setError(err.message || "Unable to update task.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  const completedTasks = tasks.filter((task) => task.isCompleted).length;
  const pendingTasks = tasks.length - completedTasks;
  const progress =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          <span className="brand-dot">T</span>
          TaskFlow
        </div>

        <p className="sidebar-section-label">WORKSPACE</p>

        <div className="dashboard-nav">
          <div className="sidebar-link active">
            <span>▦</span> Dashboard
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name || "User"}</strong>
              <small>{user.email || "TaskFlow account"}</small>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            ↪ Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <span className="topbar-label">MY WORKSPACE</span>
          <div className="topbar-profile">
            Welcome, {user.name || "User"}
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-banner">
            <div className="welcome-text">
              <span className="welcome-tag">YOUR TASK OVERVIEW</span>
              <h1>Let's get things done.</h1>
              <p>
                Stay organized, keep your focus, and make today count.
              </p>
            </div>
            <div className="welcome-graphic">
              <div className="graphic-circle">✓</div>
              <span className="graphic-spark">✦</span>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon total-icon">▦</div>
              <p>Total Tasks</p>
              <h2>{tasks.length}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon pending-icon">◷</div>
              <p>Pending Tasks</p>
              <h2>{pendingTasks}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon completed-icon">✓</div>
              <p>Completed Tasks</p>
              <h2>{completedTasks}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon progress-icon">↗</div>
              <p>Progress</p>
              <h2>{progress}%</h2>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </section>

          <section className="task-form-card">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">TASK MANAGEMENT</span>
                <h2>{editingId ? "Update your task" : "Create a new task"}</h2>
              </div>
              <span className="form-heading-icon">＋</span>
            </div>

            <form className="task-form" onSubmit={handleSubmit}>
              <div className="task-input-group">
                <label htmlFor="taskTitle">Task title</label>
                <input
                  id="taskTitle"
                  type="text"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="task-input-group">
                <label htmlFor="taskDescription">Description</label>
                <textarea
                  id="taskDescription"
                  placeholder="Add some details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                />
              </div>

              <div className="task-form-bottom">
                <div className="task-input-group">
                  <label htmlFor="dueDate">Due date</label>
                  <input
                    id="dueDate"
                    className="due-date-input"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="task-form-actions">
                  {editingId && (
                    <button
                      type="button"
                      className="cancel-task-button"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  )}

                  <button type="submit" className="create-task-button">
                    {editingId ? "Save Changes" : "＋ Add Task"}
                  </button>
                </div>
              </div>
            </form>
          </section>

          <section className="tasks-section">
            <div className="tasks-heading">
              <div>
                <span className="section-eyebrow">YOUR WORK</span>
                <h2>Your Tasks</h2>
              </div>
              <span className="task-count">{tasks.length} tasks</span>
            </div>

            {error && <div className="dashboard-error">{error}</div>}

            {loading ? (
              <div className="empty-state">Loading your tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>No tasks yet</h3>
                <p>Create your first task using the form above.</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <article
                    className={`task-card ${task.isCompleted ? "task-done" : ""}`}
                    key={task._id}
                  >
                    <button
                      className={`task-check ${task.isCompleted ? "checked" : ""}`}
                      onClick={() => handleToggle(task)}
                      aria-label="Toggle task completion"
                    >
                      {task.isCompleted ? "✓" : ""}
                    </button>

                    <div className="task-card-content">
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}

                      <div className="task-card-meta">
                        <span
                          className={`task-status ${
                            task.isCompleted
                              ? "completed-status"
                              : "pending-status"
                          }`}
                        >
                          {task.isCompleted ? "Completed" : "Pending"}
                        </span>

                        {task.dueDate && (
                          <span>
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="task-card-actions">
                      <button
                        className="edit-task-button"
                        onClick={() => handleEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-task-button"
                        onClick={() => handleDelete(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            Made for a more productive day. <strong>TaskFlow</strong>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
