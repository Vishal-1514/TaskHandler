"use client";

import { useEffect, useState, useCallback } from "react";
import TaskCard from "@/components/TaskCard";
import TaskForm from "@/components/TaskForm";
import FilterBar from "@/components/FilterBar";
import Modal from "@/components/Modal";
import { useToast } from "@/components/Toast";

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

export default function HomePage() {
  const { notify } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTasks = useCallback(async () => {
    try {
      setError("");
      const params = new URLSearchParams();
      params.set("status", status);
      params.set("priority", priority);
      params.set("sortBy", sortBy);
      params.set("order", order);
      if (search) params.set("search", search);

      const res = await fetch(`/api/tasks?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      notify("Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
  }, [status, priority, sortBy, order, search, notify]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (data: any) => {
    try {
      setSubmitting(true);
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create task");
      }
      const created = await res.json();
      setTasks((prev) => [created, ...prev]);
      setModalOpen(false);
      notify("Task created successfully!", "success");
    } catch (err: any) {
      notify(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: any) => {
    if (!editingTask) return;
    try {
      setSubmitting(true);
      const res = await fetch(`/api/tasks/${editingTask._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update task");
      }
      const updated = await res.json();
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
      setModalOpen(false);
      setEditingTask(null);
      notify("Task updated successfully!", "success");
    } catch (err: any) {
      notify(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks((prev) => prev.filter((t) => t._id !== id));
      notify("Task deleted", "success");
    } catch (err: any) {
      notify(err.message, "error");
    }
  };

  const handleStatusChange = async (id: string, newStatus: Task["status"]) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
      notify(`Status updated to "${newStatus}"`, "info");
    } catch (err: any) {
      notify(err.message, "error");
      fetchTasks();
    }
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const clearFilters = () => {
    setStatus("all");
    setPriority("all");
    setSortBy("createdAt");
    setOrder("desc");
    setSearch("");
    setSearchInput("");
  };

  // Stats
  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span className="text-2xl">📋</span> Task Tracker
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Stay organized, get things done
            </p>
          </div>
          <button
            onClick={openCreate}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold shadow-sm flex items-center gap-2 text-sm sm:text-base"
          >
            <span className="text-lg leading-none">+</span>
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total" value={stats.total} color="bg-gray-100 text-gray-700" />
          <StatCard label="To Do" value={stats.todo} color="bg-blue-100 text-blue-700" />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            color="bg-yellow-100 text-yellow-700"
          />
          <StatCard label="Done" value={stats.done} color="bg-green-100 text-green-700" />
        </div>

        {/* Filters */}
        <FilterBar
          status={status}
          priority={priority}
          sortBy={sortBy}
          order={order}
          search={searchInput}
          onStatusChange={setStatus}
          onPriorityChange={setPriority}
          onSortByChange={setSortBy}
          onOrderChange={setOrder}
          onSearchChange={setSearchInput}
          onClear={clearFilters}
          totalCount={stats.total}
          filteredCount={tasks.length}
        />

        {/* Task List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500">Loading tasks...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center">
            {error}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState onCreate={openCreate} hasFilters={status !== "all" || priority !== "all" || search !== ""} onClear={clearFilters} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={openEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingTask ? "Edit Task" : "Create New Task"}
      >
        <TaskForm
          initialData={editingTask}
          onSubmit={editingTask ? handleUpdate : handleCreate}
          onCancel={closeModal}
          isSubmitting={submitting}
        />
      </Modal>

      <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-gray-400">
        Built with React • Next.js • PostgreSQL • Tailwind CSS
      </footer>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className={`rounded-lg p-3 sm:p-4 ${color}`}>
      <div className="text-xs font-medium opacity-80">{label}</div>
      <div className="text-2xl sm:text-3xl font-bold">{value}</div>
    </div>
  );
}

function EmptyState({
  onCreate,
  hasFilters,
  onClear,
}: {
  onCreate: () => void;
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="text-center py-16 bg-white rounded-lg border border-dashed border-gray-300">
      <div className="text-6xl mb-4">📝</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        {hasFilters ? "No tasks match your filters" : "No tasks yet"}
      </h3>
      <p className="text-gray-500 mb-6 max-w-sm mx-auto">
        {hasFilters
          ? "Try adjusting your filters or create a new task."
          : "Get started by creating your first task."}
      </p>
      <div className="flex justify-center gap-3">
        {hasFilters && (
          <button
            onClick={onClear}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            Clear filters
          </button>
        )}
        <button
          onClick={onCreate}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
        >
          Create Task
        </button>
      </div>
    </div>
  );
}
