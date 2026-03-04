"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge } from "@/components/ui"
import { fmt, getWeekStart, addDays, formatHours, statusColor, today } from "@/lib/utils"
import type { ModuleProps } from "@/lib/types"

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function WeeklySummary({ user, logs, leaves, staff }: ModuleProps) {
  const isAdmin = user.role !== "staff"
  const [weekStart, setWeekStart] = useState(getWeekStart(fmt(today)))

  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const prevWeek = () => setWeekStart(addDays(weekStart, -7))
  const nextWeek = () => setWeekStart(addDays(weekStart, 7))
  const goToday = () => setWeekStart(getWeekStart(fmt(today)))

  const staffList = isAdmin
    ? staff.filter((s) => s.role === "staff")
    : staff.filter((s) => s.id === user.id)

  const weekLabel = `${new Date(weekStart + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })} — ${new Date(addDays(weekStart, 6) + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`

  const weekData = useMemo(() => {
    return staffList.map((s) => {
      const days = weekDates.map((d) => {
        const dayLog = logs.find((l) => l.staffId === s.id && l.date === d)
        return {
          date: d,
          hours: dayLog?.totalHours || 0,
          status: dayLog?.status || null,
        }
      })
      const totalHours = days.reduce((acc, d) => acc + d.hours, 0)
      return { staff: s, days, totalHours }
    })
  }, [staffList, weekDates, logs])

  const teamTotals = weekDates.map((_, i) =>
    weekData.reduce((acc, row) => acc + row.days[i].hours, 0)
  )
  const grandTotal = teamTotals.reduce((a, b) => a + b, 0)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Weekly Summary</h1>
          <p className="text-slate-500 text-sm">
            {staffList.length} staff · {formatHours(grandTotal)} total
          </p>
        </div>
      </div>

      {/* Week Navigator */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
        <button
          onClick={prevWeek}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-slate-800">{weekLabel}</h3>
          <button
            onClick={goToday}
            className="px-3 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          >
            Today
          </button>
        </div>
        <button
          onClick={nextWeek}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekly Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-40">
                  Employee
                </th>
                {weekDates.map((d, i) => {
                  const date = new Date(d + "T00:00:00")
                  const isToday = d === fmt(today)
                  return (
                    <th
                      key={d}
                      className={`text-center px-3 py-3 text-xs font-semibold uppercase tracking-wide min-w-20 ${
                        isToday ? "text-blue-600" : "text-slate-500"
                      }`}
                    >
                      <div>{DAY_LABELS[i]}</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        {date.getDate()}/{date.getMonth() + 1}
                      </div>
                    </th>
                  )
                })}
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {weekData.map((row) => (
                <tr key={row.staff.id} className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={row.staff.name} color={row.staff.color} size={6} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{row.staff.name}</p>
                        <p className="text-xs text-slate-400">{row.staff.dept}</p>
                      </div>
                    </div>
                  </td>
                  {row.days.map((day) => (
                    <td key={day.date} className="text-center px-3 py-3">
                      {day.hours > 0 ? (
                        <div>
                          <div className="text-sm font-semibold" style={{ color: T.accent }}>
                            {day.hours.toFixed(1)}h
                          </div>
                          {day.status && (
                            <Badge label={day.status} color={statusColor(day.status)} />
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-300 text-xs">—</span>
                      )}
                    </td>
                  ))}
                  <td className="text-center px-4 py-3">
                    <span className="text-sm font-bold text-slate-800">
                      {formatHours(row.totalHours)}
                    </span>
                  </td>
                </tr>
              ))}

              {/* Team Totals Row */}
              {isAdmin && (
                <tr className="border-t-2 border-slate-200" style={{ background: T.bg }}>
                  <td className="px-4 py-3 text-sm font-bold text-slate-700">Team Total</td>
                  {teamTotals.map((total, i) => (
                    <td key={i} className="text-center px-3 py-3 text-sm font-bold text-slate-700">
                      {total > 0 ? total.toFixed(1) + "h" : "—"}
                    </td>
                  ))}
                  <td className="text-center px-4 py-3 text-sm font-bold" style={{ color: T.accent }}>
                    {formatHours(grandTotal)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Weekly Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {weekData.map((row) => (
          <div key={row.staff.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <Avatar name={row.staff.name} color={row.staff.color} size={7} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">{row.staff.name}</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Week Total</span>
              <span className="text-lg font-bold" style={{ color: T.accent }}>
                {formatHours(row.totalHours)}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
              <div
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (row.totalHours / 40) * 100)}%`,
                  background: row.totalHours >= 35 ? T.success : row.totalHours >= 20 ? T.warning : T.danger,
                }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">{Math.round((row.totalHours / 40) * 100)}% of 40h target</p>
          </div>
        ))}
      </div>
    </div>
  )
}
