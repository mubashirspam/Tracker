"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge } from "@/components/ui"
import { fmt, formatDate, statusColor } from "@/lib/utils"
import type { ModuleProps, TimeLog, AttendanceStatus } from "@/lib/types"

const STATUS_COLORS: Record<string, string> = {
  Present: T.success,
  WFH: T.accent,
  "Half-Day": T.warning,
  Leave: T.purple,
  Absent: T.danger,
  "Public Holiday": T.teal,
}

export function Attendance({ user, logs, staff }: ModuleProps) {
  const isAdmin = user.role !== "staff"
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const monthLabel = currentDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" })

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const staffList = isAdmin
    ? staff.filter((s) => s.role === "staff")
    : staff.filter((s) => s.id === user.id)

  const logsByDate = useMemo(() => {
    const map: Record<string, Record<number, TimeLog>> = {}
    const filteredLogs = isAdmin ? logs : logs.filter((l) => l.staffId === user.id)
    for (const log of filteredLogs) {
      const d = new Date(log.date + "T00:00:00")
      if (d.getMonth() === month && d.getFullYear() === year) {
        const key = log.date
        if (!map[key]) map[key] = {}
        map[key][log.staffId] = log
      }
    }
    return map
  }, [logs, month, year, isAdmin, user.id])

  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  // Build calendar grid
  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d)

  const getStatusForDay = (staffId: number, day: number): AttendanceStatus | null => {
    const dateStr = fmt(new Date(year, month, day))
    return logsByDate[dateStr]?.[staffId]?.status || null
  }

  // Stats
  const totalPresent = Object.values(logsByDate).reduce((acc, dayLogs) => {
    return acc + Object.values(dayLogs).filter((l) => l.status === "Present" || l.status === "WFH").length
  }, 0)

  const totalAbsent = Object.values(logsByDate).reduce((acc, dayLogs) => {
    return acc + Object.values(dayLogs).filter((l) => l.status === "Absent").length
  }, 0)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Calendar</h1>
          <p className="text-slate-500 text-sm">
            {staffList.length} staff · {totalPresent} present days · {totalAbsent} absent days
          </p>
        </div>
      </div>

      {/* Month Navigator */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="font-bold text-slate-800 text-lg">{monthLabel}</h3>
        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className="w-3 h-3 rounded" style={{ background: color }} />
            {status}
          </div>
        ))}
      </div>

      {/* Per-Staff Calendar Grid */}
      {staffList.map((s) => (
        <div key={s.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3" style={{ background: T.bg }}>
            <Avatar name={s.name} color={s.color} size={7} />
            <div>
              <p className="text-sm font-semibold text-slate-700">{s.name}</p>
              <p className="text-xs text-slate-400">{s.dept} · {s.position}</p>
            </div>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1">
              {dayHeaders.map((d) => (
                <div key={d} className="text-center text-xs font-semibold text-slate-400 py-1">
                  {d}
                </div>
              ))}
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-9" />
                }
                const status = getStatusForDay(s.id, day)
                const color = status ? STATUS_COLORS[status] || "#e2e8f0" : undefined
                const isWeekend = new Date(year, month, day).getDay() === 0 || new Date(year, month, day).getDay() === 6
                const isToday = fmt(new Date()) === fmt(new Date(year, month, day))

                return (
                  <div
                    key={day}
                    className={`h-9 rounded-lg flex items-center justify-center text-xs font-medium transition-colors ${
                      isToday ? "ring-2 ring-blue-400" : ""
                    } ${isWeekend && !status ? "bg-slate-50 text-slate-300" : ""}`}
                    style={color ? { background: color + "20", color } : undefined}
                    title={status ? `${day}: ${status}` : `${day}`}
                  >
                    {day}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ))}

      {/* Summary Table */}
      {isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800">Monthly Summary — {monthLabel}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: T.bg }}>
                  {["Employee", "Present", "WFH", "Half-Day", "Leave", "Absent", "Attendance %"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {staffList.map((s) => {
                  const staffLogs = Object.values(logsByDate).flatMap((dayLogs) =>
                    Object.values(dayLogs).filter((l) => l.staffId === s.id)
                  )
                  const present = staffLogs.filter((l) => l.status === "Present").length
                  const wfh = staffLogs.filter((l) => l.status === "WFH").length
                  const halfDay = staffLogs.filter((l) => l.status === "Half-Day").length
                  const leave = staffLogs.filter((l) => l.status === "Leave").length
                  const absent = staffLogs.filter((l) => l.status === "Absent").length
                  const workingDays = Math.max(1, present + wfh + halfDay + leave + absent)
                  const pct = Math.round(((present + wfh + halfDay * 0.5) / workingDays) * 100)

                  return (
                    <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={s.name} color={s.color} size={6} />
                          <span className="text-sm font-medium text-slate-700">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-emerald-600">{present}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-blue-600">{wfh}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-amber-600">{halfDay}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-purple-600">{leave}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-red-500">{absent}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 max-w-24">
                            <div
                              className="h-1.5 rounded-full"
                              style={{
                                width: `${pct}%`,
                                background: pct >= 80 ? T.success : pct >= 60 ? T.warning : T.danger,
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
