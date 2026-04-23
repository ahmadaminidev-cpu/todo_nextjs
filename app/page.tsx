"use client";

import { useState, useEffect } from "react";
import TaskPanel from "./components/TaskPanel";
import CalendarPanel from "./components/CalendarPanel";
import { Task } from "./types";

const INITIAL_TASKS: Task[] = [
  { id: "1", text: "Pay the electric bill", completed: false, priority: "red", section: "today" },
  { id: "2", text: "Book an appointment at the embassy", completed: false, priority: "blue", section: "today" },
  { id: "3", text: "Learn how to make a croissant", completed: true, priority: null, section: "today" },
  { id: "4", text: "Ask mom about the hotel", completed: false, time: "15:30", priority: null, section: "today" },
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function tomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("kiro-tasks");
    setTasks(saved ? JSON.parse(saved) : INITIAL_TASKS);
  }, []);

  // Persist on every change
  useEffect(() => {
    if (tasks.length > 0 || localStorage.getItem("kiro-tasks")) {
      localStorage.setItem("kiro-tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  const addTask = (task: Omit<Task, "id">) => {
    setTasks((prev) => [...prev, { ...task, id: Date.now().toString() }]);
  };

  const updateTask = (id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Resolve which date string a task belongs to
  const taskDate = (task: Task): string => {
    if (task.section === "today") return todayStr();
    if (task.section === "tomorrow") return tomorrowStr();
    return task.date ?? "";
  };

  // Tasks that have a time on the selected calendar date → shown in timeline
  const selectedDateStr = selectedDate.toISOString().slice(0, 10);
  const timelineTasks = tasks.filter(
    (t) => taskDate(t) === selectedDateStr && t.time
  );

  // Dot map: date string → count
  const dotMap: Record<string, number> = {};
  tasks.forEach((t) => {
    const d = taskDate(t);
    if (d) dotMap[d] = (dotMap[d] ?? 0) + 1;
  });

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background:
          "linear-gradient(135deg, #b8cfe8 0%, #a0b8d0 30%, #8fa8c0 60%, #7a95b0 100%)",
      }}
    >
      <div className="flex gap-5 w-full max-w-5xl h-[780px]">
        <TaskPanel
          tasks={tasks}
          selectedDate={selectedDate}
          onAdd={addTask}
          onUpdate={updateTask}
          onDelete={deleteTask}
        />
        <CalendarPanel
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          timelineTasks={timelineTasks}
          dotMap={dotMap}
        />
      </div>
    </div>
  );
}
