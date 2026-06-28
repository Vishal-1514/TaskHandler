"use client";

interface Task {
  _id: string;
  title: string;
  description: string | null;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
onStatusChange: (id: string, status: Task["status"]) => void;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const statusColors = {
    todo: "bg-gray-100 text-gray-700 border-gray-300",
    "in-progress": "bg-yellow-100 text-yellow-800 border-yellow-300",
    done: "bg-green-100 text-green-800 border-green-300",
  };

  const statusLabels = {
    todo: "To Do",
    "in-progress": "In Progress",
    done: "Done",
  };

  const priorityColors = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-orange-100 text-orange-700",
    high: "bg-red-100 text-red-700",
  };

  const priorityIcons = {
    low: "▽",
    medium: "◇",
    high: "△",
  };

  const isOverdue =
    task.dueDate &&
    task.status !== "done" &&
    new Date(task.dueDate) < new Date(new Date().toDateString());

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div
      className={`bg-white rounded-lg border-2 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all ${
        task.status === "done" ? "opacity-75" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap mb-2">
            <h3
              className={`font-semibold text-gray-900 break-words ${
                task.status === "done" ? "line-through" : ""
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 mb-3 break-words whitespace-pre-wrap">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`px-2 py-1 rounded-full border font-medium ${statusColors[task.status]}`}
            >
              {statusLabels[task.status]}
            </span>
            <span
              className={`px-2 py-1 rounded-full font-medium ${priorityColors[task.priority]}`}
            >
              {priorityIcons[task.priority]} {task.priority}
            </span>
            {task.dueDate && (
              <span
                className={`px-2 py-1 rounded-full font-medium ${
                  isOverdue
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                📅 {formatDate(task.dueDate)}
                {isOverdue && " (overdue)"}
              </span>
            )}
            <span className="text-gray-400">
              Created {formatDate(task.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0">
          <select
            value={task.status}
            onChange={(e) =>
              onStatusChange(task._id, e.target.value as Task["status"])
            }
            className="text-xs px-2 py-1 border border-gray-300 rounded-md bg-white cursor-pointer"
            aria-label="Change status"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <button
            onClick={() => onEdit(task)}
            className="text-xs px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md hover:bg-indigo-100 transition font-medium"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="text-xs px-3 py-1 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
