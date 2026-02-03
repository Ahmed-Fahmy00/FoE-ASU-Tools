import { useState, useEffect } from "react";

const Tasks = () => {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("asu-compass-tasks");
    return saved ? JSON.parse(saved) : [];
  });
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    localStorage.setItem("asu-compass-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask, completed: false }]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  return (
    <div className="tasks-page">
      <header>
        <h1>Academic Task Manager</h1>
      </header>

      <div className="tasks-container">
        <div className="task-form-wrapper">
          <form onSubmit={addTask} className="task-form">
            <input
              type="text"
              placeholder="Add a new task (e.g. Study for Logic Design...)"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
            />
            <button type="submit">
              <i className="fas fa-plus"></i> Add
            </button>
          </form>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="no-tasks">No tasks yet. Start by adding one above!</p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`task-item ${task.completed ? "completed" : ""}`}
              >
                <div
                  className="task-content"
                  onClick={() => toggleTask(task.id)}
                >
                  <i
                    className={`far ${task.completed ? "fa-check-circle" : "fa-circle"}`}
                  ></i>
                  <span>{task.text}</span>
                </div>
                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Tasks;
