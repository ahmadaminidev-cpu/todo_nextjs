"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { Task } from "../types";

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const WEEKDAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const EVENT_COLORS = [
  { bg: "bg-purple-200", text: "text-purple-900", border: "border-purple-300" },
  { bg: "bg-blue-500",   text: "text-white",      border: "border-blue-400"   },
  { bg: "bg-teal-400",   text: "text-teal-900",   border: "border-teal-300"   },
  { bg: "bg-orange-300", text: "text-orange-900", border: "border-orange-400" },
];

function getDaysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}
function getFirstDay(y: number, m: number) {
  return new Date(y, m, 1).getDay();
}
function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseHour(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
}
function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${ampm}`;
}

interface Props {
  selectedDate: Date;
  onDateChange: (d: Date) => void;
  timelineTasks: Task[];
  dotMap: Record<string, number>;
}

export default function CalendarPanel({ selectedDate, onDateChange, timelineTasks, dotMap }: Props) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [nowFraction, setNowFraction] = useState<number | null>(null);

  // Real current time for "now" line
  useEffect(() => {
    const update = () => {
      const n = new Date();
      setNowFraction(n.getHours() + n.getMinutes() / 60);
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDay(year, month);

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  // Timeline: 6am – 10pm
  const HOUR_START = 6;
  const HOUR_END = 22;
  const HOURS = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => i + HOUR_START);
  const HOUR_HEIGHT = 56;

  // Sort tasks by time
  const sorted = [...timelineTasks].sort((a, b) =>
    parseHour(a.time!) - parseHour(b.time!)
  );

  const selectedStr = toDateStr(selectedDate);
  const todayStr = toDateStr(today);
  const isSelectedToday = selectedStr === todayStr;

  return (
    <div className="bg-white rounded-2xl shadow-xl flex flex-col flex-1 overflow-hidden min-w-0">
      {/* ── Calendar header ── */}
      <div className="p-5 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {MONTHS[month]} {year}
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {WEEKDAYS[selectedDate.getDay()]}
            </p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={prevMonth}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={nextMonth}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedStr;
            const count = dotMap[dateStr] ?? 0;

            return (
              <div
                key={day}
                onClick={() => onDateChange(new Date(year, month, day))}
                className="flex flex-col items-center py-0.5 cursor-pointer"
              >
                <span
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors
                    ${isToday && !isSelected ? "bg-blue-500 text-white" : ""}
                    ${isSelected && !isToday ? "bg-gray-800 text-white" : ""}
                    ${isSelected && isToday ? "bg-blue-600 text-white" : ""}
                    ${!isToday && !isSelected ? "text-gray-700 hover:bg-gray-100" : ""}
                  `}
                >
                  {day}
                </span>
                {count > 0 && (
                  <div className="flex gap-0.5 mt-0.5">
                    {Array.from({ length: Math.min(count, 3) }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-1 h-1 rounded-full ${
                          i === 0 ? "bg-red-400" : i === 1 ? "bg-blue-400" : "bg-teal-400"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Timeline ── */}
      <div className="flex-1 overflow-y-auto">
        {/* Selected date label */}
        <div className="px-5 pt-3 pb-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            {isSelectedToday ? "Today" : selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
          </span>
          {sorted.length === 0 && (
            <span className="text-xs text-gray-300">No timed tasks</span>
          )}
        </div>

        <div className="relative" style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}>
          {/* Hour rows */}
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="absolute left-0 right-0 flex"
              style={{ top: `${(hour - HOUR_START) * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
            >
              <div className="w-14 flex-shrink-0 flex items-start justify-end pr-3 pt-1">
                <span className="text-xs text-gray-400 font-medium">
                  {hour === 12 ? "12 PM" : hour < 12 ? `${hour} AM` : `${hour - 12} PM`}
                </span>
              </div>
              <div className="flex-1 border-t border-gray-100" />
            </div>
          ))}

          {/* Now indicator — only show on today's view */}
          {isSelectedToday && nowFraction !== null && nowFraction >= HOUR_START && nowFraction <= HOUR_END && (
            <div
              className="absolute left-14 right-0 flex items-center z-20 pointer-events-none"
              style={{ top: `${(nowFraction - HOUR_START) * HOUR_HEIGHT}px` }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1.5 flex-shrink-0 shadow" />
              <div className="flex-1 h-px bg-red-400" />
            </div>
          )}

          {/* Task events */}
          {sorted.map((task, idx) => {
            const startH = parseHour(task.time!);
            const top = (startH - HOUR_START) * HOUR_HEIGHT;
            const height = HOUR_HEIGHT - 6;
            const colors = EVENT_COLORS[idx % EVENT_COLORS.length];

            return (
              <div
                key={task.id}
                className={`absolute left-16 right-4 rounded-xl px-3 py-2 ${colors.bg} ${colors.text} border ${colors.border} z-10`}
                style={{ top: `${top}px`, height: `${height}px` }}
              >
                <div className="flex items-center justify-between gap-2 h-full">
                  <div className="min-w-0 flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${
                        task.completed ? "bg-current border-current opacity-60" : "border-current opacity-60"
                      }`}
                    />
                    <p className={`text-sm font-semibold leading-tight truncate ${task.completed ? "line-through opacity-60" : ""}`}>
                      {task.text}
                    </p>
                  </div>
                  <span className="text-xs opacity-70 flex-shrink-0">{formatTime(task.time!)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
