"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, CheckCircle2, Circle, Clock, Flag } from "lucide-react";
import type { Task, Priority, Section } from "../types";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function tomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${m.toString().padStart(2, "0")}${ampm}`;
}

const PRIORITY_COLORS: Record<NonNullable<Priority>, string> = {
  red: "bg-red-400",
  blue: "bg-blue-400",
  purple: "bg-purple-400",
};
const PRIORITY_LABEL: Record<NonNullable<Priority>, string> = {
  red: "High",
  blue: "Medium",
  purple: "Low",
};

interface Props {
  tasks: Task[];
  selectedDate: Date;
  onAdd: (task: Omit<Task, "id">) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

export default function TaskPanel({ tasks, selectedDate, onAdd, onUpdate, onDelete }: Props) {
  const [addingTo, setAddingTo] = useState<Section | null>(null);
  const [quickAdd, setQuickAdd] = useState("");

  const bySection = (s: Section) => tasks.filter((t) => t.section === s);
  const upcomingCount = bySection("upcoming").length;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAdd.trim()) return;
    onAdd({ text: quickAdd.trim(), completed: false, priority: null, section: "today" });
    setQuickAdd("");
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl flex flex-col w-[420px] min-w-[340px] overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-0">
        <Section
          title="Today"
          section="today"
          tasks={bySection("today")}
          onUpdate={onUpdate}
          onDelete={onDelete}
          isAdding={addingTo === "today"}
          onStartAdd={() => setAddingTo("today")}
          onCancelAdd={() => setAddingTo(null)}
          onAdd={(t) => { onAdd({ ...t, section: "today" }); setAddingTo(null); }}
        />
        <Section
          title="Tomorrow"
          section="tomorrow"
          tasks={bySection("tomorrow")}
          onUpdate={onUpdate}
          onDelete={onDelete}
          isAdding={addingTo === "tomorrow"}
          onStartAdd={() => setAddingTo("tomorrow")}
          onCancelAdd={() => setAddingTo(null)}
          onAdd={(t) => { onAdd({ ...t, section: "tomorrow" }); setAddingTo(null); }}
        />
        <Section
          title="Upcoming"
          section="upcoming"
          tasks={bySection("upcoming")}
          onUpdate={onUpdate}
          onDelete={onDelete}
          isAdding={addingTo === "upcoming"}
          onStartAdd={() => setAddingTo("upcoming")}
          onCancelAdd={() => setAddingTo(null)}
          onAdd={(t) => { onAdd({ ...t, section: "upcoming" }); setAddingTo(null); }}
          badge={upcomingCount > 0 ? upcomingCount : undefined}
          showDatePicker
        />
      </div>

      {/* Quick add bar */}
      <form
        onSubmit={handleQuickAdd}
        className="border-t border-gray-100 px-4 py-3 flex items-center gap-2 flex-shrink-0"
      >
        <input
          type="text"
          value={quickAdd}
          onChange={(e) => setQuickAdd(e.target.value)}
          placeholder="Click to quickly add a task"
          className="flex-1 text-sm text-gray-500 placeholder-gray-300 outline-none bg-transparent"
        />
        <button
          type="submit"
          className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
        >
          <Plus size={16} className="text-gray-500" />
        </button>
      </form>
    </div>
  );
}

// ─── Section ────────────────────────────────────────────────────────────────

interface SectionProps {
  title: string;
  section: Section;
  tasks: Task[];
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
  isAdding: boolean;
  onStartAdd: () => void;
  onCancelAdd: () => void;
  onAdd: (task: Omit<Task, "id" | "section">) => void;
  badge?: number;
  showDatePicker?: boolean;
}

function Section({
  title, tasks, onUpdate, onDelete,
  isAdding, onStartAdd, onCancelAdd, onAdd,
  badge, showDatePicker,
}: SectionProps) {
  const [text, setText] = useState("");
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState<Priority>(null);
  const [date, setDate] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAdding) {
      setText(""); setTime(""); setPriority(null); setDate("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isAdding]);

  const submit = () => {
    if (!text.trim()) return;
    onAdd({ text: text.trim(), completed: false, priority, time: time || undefined, date: date || undefined });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          {badge !== undefined && (
            <span className="w-6 h-6 rounded-full bg-gray-700 text-white text-xs flex items-center justify-center font-semibold">
              {badge}
            </span>
          )}
        </div>
        <button
          onClick={onStartAdd}
          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
        ))}

        {isAdding && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 space-y-2">
            <div className="flex items-center gap-2">
              <Circle size={18} className="text-gray-300 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                  if (e.key === "Escape") onCancelAdd();
                }}
                placeholder="Task name..."
                className="flex-1 text-sm text-gray-700 outline-none bg-transparent font-medium"
              />
              <button onClick={onCancelAdd} className="text-gray-400 hover:text-gray-600">
                <X size={15} />
              </button>
            </div>

            {/* Options row */}
            <div className="flex items-center gap-2 pl-6">
              {/* Time picker */}
              <label className="flex items-center gap-1 text-xs text-gray-400 cursor-pointer hover:text-gray-600 border border-gray-200 rounded-lg px-2 py-1 bg-white">
                <Clock size={12} />
                {time ? formatTime(time) : "Time"}
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="absolute opacity-0 w-0 h-0"
                />
              </label>

              {/* Date picker (upcoming only) */}
              {showDatePicker && (
                <label className="flex items-center gap-1 text-xs text-gray-400 cursor-pointer hover:text-gray-600 border border-gray-200 rounded-lg px-2 py-1 bg-white">
                  📅 {date || "Date"}
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="absolute opacity-0 w-0 h-0"
                  />
                </label>
              )}

              {/* Priority */}
              {(["red", "blue", "purple"] as NonNullable<Priority>[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(priority === p ? null : p)}
                  title={PRIORITY_LABEL[p]}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    priority === p ? "border-gray-600 scale-110" : "border-transparent"
                  } ${PRIORITY_COLORS[p]}`}
                />
              ))}
            </div>

            {/* Add button */}
            <div className="flex justify-end pl-6">
              <button
                onClick={submit}
                disabled={!text.trim()}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Add Task
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TaskRow ─────────────────────────────────────────────────────────────────

interface TaskRowProps {
  task: Task;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

function TaskRow({ task, onUpdate, onDelete }: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [showOptions, setShowOptions] = useState(false);

  const commitEdit = () => {
    if (editText.trim()) onUpdate(task.id, { text: editText.trim() });
    else setEditText(task.text);
    setEditing(false);
  };

  return (
    <div
      className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 hover:border-gray-200 hover:shadow-sm transition-all"
    >
      {/* Toggle */}
      <button
        onClick={() => onUpdate(task.id, { completed: !task.completed })}
        className={`flex-shrink-0 transition-colors ${
          task.completed ? "text-emerald-400" : "text-gray-300 hover:text-gray-500"
        }`}
      >
        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
      </button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              if (e.key === "Escape") { setEditText(task.text); setEditing(false); }
            }}
            className="w-full text-sm font-medium text-gray-800 outline-none border-b border-blue-300 bg-transparent"
          />
        ) : (
          <span
            onDoubleClick={() => { if (!task.completed) setEditing(true); }}
            className={`text-sm font-medium select-none ${
              task.completed ? "line-through text-gray-400" : "text-gray-800"
            }`}
          >
            {task.text}
          </span>
        )}

        {/* Priority dots */}
        {task.priority && !task.completed && (
          <div className="flex gap-1 mt-0.5">
            <span className={`h-0.5 w-4 rounded-full ${PRIORITY_COLORS[task.priority]}`} />
            <span className={`h-0.5 w-3 rounded-full ${PRIORITY_COLORS[task.priority]} opacity-50`} />
          </div>
        )}
      </div>

      {/* Time badge */}
      {task.time && (
        <label className="flex items-center gap-1 text-xs text-gray-400 border border-gray-200 rounded px-1.5 py-0.5 cursor-pointer hover:border-gray-300 flex-shrink-0">
          <Clock size={10} />
          {formatTime(task.time)}
          <input
            type="time"
            value={task.time}
            onChange={(e) => onUpdate(task.id, { time: e.target.value })}
            className="absolute opacity-0 w-0 h-0"
          />
        </label>
      )}

      {/* Actions (visible on hover) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        {/* Priority cycle */}
        <button
          onClick={() => {
            const cycle: (Priority)[] = [null, "red", "blue", "purple"];
            const idx = cycle.indexOf(task.priority);
            onUpdate(task.id, { priority: cycle[(idx + 1) % cycle.length] });
          }}
          title="Cycle priority"
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-100"
        >
          <Flag size={13} className={task.priority ? PRIORITY_COLORS[task.priority].replace("bg-", "text-") : "text-gray-300"} />
        </button>

        {/* Add/edit time */}
        <label
          title="Set time"
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-100 cursor-pointer"
        >
          <Clock size={13} className="text-gray-300 hover:text-gray-500" />
          <input
            type="time"
            value={task.time ?? ""}
            onChange={(e) => onUpdate(task.id, { time: e.target.value || undefined })}
            className="absolute opacity-0 w-0 h-0"
          />
        </label>

        {/* Delete */}
        <button
          onClick={() => onDelete(task.id)}
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
