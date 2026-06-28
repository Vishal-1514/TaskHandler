"use client";

interface FilterBarProps {
  status: string;
  priority: string;
  sortBy: string;
  order: string;
  search: string;
  onStatusChange: (v: string) => void;
  onPriorityChange: (v: string) => void;
  onSortByChange: (v: string) => void;
  onOrderChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  onClear: () => void;
  totalCount: number;
  filteredCount: number;
}

export default function FilterBar({
  status,
  priority,
  sortBy,
  order,
  search,
  onStatusChange,
  onPriorityChange,
  onSortByChange,
  onOrderChange,
  onSearchChange,
  onClear,
  totalCount,
  filteredCount,
}: FilterBarProps) {
  const hasFilters =
    status !== "all" ||
    priority !== "all" ||
    sortBy !== "createdAt" ||
    order !== "desc" ||
    search !== "";

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
          />
        </div>
        <div className="text-sm text-gray-600 font-medium whitespace-nowrap">
          {filteredCount} of {totalCount} tasks
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white cursor-pointer"
          >
            <option value="all">All</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white cursor-pointer"
          >
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white cursor-pointer"
          >
            <option value="createdAt">Created</option>
            <option value="title">Title</option>
            <option value="priority">Priority</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Order
          </label>
          <select
            value={order}
            onChange={(e) => onOrderChange(e.target.value)}
            className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white cursor-pointer"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <div className="flex justify-end">
          <button
            onClick={onClear}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
