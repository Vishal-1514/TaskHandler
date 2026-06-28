import { NextResponse } from "next/server";
import dbConnect from "@/db";
import Task from "@/model/settings.model";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(task);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch task" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const body = await request.json();

    const { title, description, status, priority, dueDate } = body;

    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      );
    }

    // Validation
    if (title !== undefined) {
      if (!title.trim()) {
        return NextResponse.json(
          { error: "Title is required" },
          { status: 400 }
        );
      }

      if (title.length > 200) {
        return NextResponse.json(
          { error: "Title must be 200 characters or less" },
          { status: 400 }
        );
      }
    }

    const validStatuses = ["todo", "in-progress", "done"];
    const validPriorities = ["low", "medium", "high"];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json(
        { error: "Invalid priority" },
        { status: 400 }
      );
    }

    task.title = title !== undefined ? title.trim() : task.title;
    task.description =
      description !== undefined ? description?.trim() || "" : task.description;
    task.status = status !== undefined ? status : task.status;
    task.priority = priority !== undefined ? priority : task.priority;
    task.dueDate =
      dueDate !== undefined
        ? dueDate
          ? new Date(dueDate)
          : null
        : task.dueDate;

    const updatedTask = await task.save();

    return NextResponse.json(updatedTask);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      id: deletedTask._id,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to delete task" },
      { status: 500 }
    );
  }
}