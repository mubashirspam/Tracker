"use client"

import { useState, useMemo } from "react"
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts"
import { Download } from "lucide-react"
import { T, CHART_COLORS } from "@/lib/constants/theme"
import { Avatar, Badge } from "@/components/ui"
import { daysAgo, formatHours, monthName } from "@/lib/utils"
import type { ModuleProps } from "@/lib/types"

type ReportTab = "monthly" | "person" | "trend" | "leave"

export function Reports({ user, logs, leaves, staff }: ModuleProps) {
  const [tab, setTab] = useState<ReportTab>("monthly")

  const tabs: { id: ReportTab; label: string }[] = [
    { id: "monthly", label: "Monthly Overview" },
    { id: "person", label: "Per Person" },
    { id: "trend", label: "8-Week Trend" },
    { id: "leave", label: "Leave Breakdown" },
  ]

  // Monthly data
  const monthlyData = useMemo(
    () =>
      Array.from({ length: 12 }, (_, m) => {
        const monthLogs = logs.filter((l) => new Date(l.date + "T00:00:00").getMonth() === m)
        const hours = monthLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
        const entries = monthLogs.length
        return { month: monthName(m), hours: +hours.toFixed(1), entries }
      }),
    [logs]
  )

  // Per person data
  const personData = useMemo(
    () =>
      staff
        .filter((s) => s.role === "staff")
        .map((s) => {
          const sLogs = logs.filter((l) => l.staffId === s.id)
          const totalHours = sLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
          return { name: s.name.split(" ")[0], hours: +totalHours.toFixed(1), color: s.color }
        }),
    [logs, staff]
  )

  // 8-week trend
  const trendData = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const weekEnd = 7 * (7 - i)
        const weekStart = weekEnd + 7
        const weekLogs = logs.filter((l) => {
          const d = daysAgo(0)
          const logDate = l.date
          return logDate >= daysAgo(weekStart) && logDate < daysAgo(weekEnd)
        })
        const hours = weekLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
        return { week: `W${i + 1}`, hours: +hours.toFixed(1) }
      }),
    [logs]
  )

  // Leave breakdown
  const leaveData = useMemo(() => {
    const types: Record<string, number> = {}
    leaves
      .filter((l) => l.status === "Approved")
      .forEach((l) => {
        types[l.type] = (types[l.type] || 0) + l.days
      })
    return Object.entries(types).map(([name, value], i) => ({
      name,
      value,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }))
  }, [leaves])

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-500 text-sm">Comprehensive workforce insights</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Download size={16} /> Export Report
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-blue-100 text-blue-700"
                : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Monthly Overview */}
      {tab === "monthly" && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">Monthly Hours Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Legend />
              <Bar dataKey="hours" name="Total Hours" fill={T.accent} radius={[4, 4, 0, 0]} />
              <Bar dataKey="entries" name="Entries" fill={T.success} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Per Person */}
      {tab === "person" && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">Hours Per Employee</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={personData} barSize={32} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Bar dataKey="hours" name="Total Hours" radius={[0, 4, 4, 0]}>
                {personData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Summary Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: T.bg }}>
                  {["Employee", "Total Hours", "Avg/Day", "Days Logged"].map((h) => (
                    <th key={h} className="text-left px-4 py-2 text-xs font-semibold text-slate-500 uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {staff
                  .filter((s) => s.role === "staff")
                  .map((s) => {
                    const sLogs = logs.filter((l) => l.staffId === s.id)
                    const totalH = sLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
                    const avg = sLogs.length > 0 ? totalH / sLogs.length : 0
                    return (
                      <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50">
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <Avatar name={s.name} color={s.color} size={6} />
                            <span className="text-sm font-medium">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-sm font-bold" style={{ color: T.accent }}>
                          {formatHours(totalH)}
                        </td>
                        <td className="px-4 py-2 text-sm text-slate-600">{avg.toFixed(1)}h</td>
                        <td className="px-4 py-2 text-sm text-slate-600">{sLogs.length}</td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8-Week Trend */}
      {tab === "trend" && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">8-Week Hours Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Line
                type="monotone" dataKey="hours" name="Hours"
                stroke={T.accent} strokeWidth={3}
                dot={{ fill: T.accent, strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Leave Breakdown */}
      {tab === "leave" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Leave by Type</h3>
            {leaveData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={leaveData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                      {leaveData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8, border: "none" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {leaveData.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                        <span className="text-slate-600">{d.name}</span>
                      </div>
                      <span className="font-semibold text-slate-700">{d.value} days</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm text-center py-8">No approved leaves to display</p>
            )}
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Leave by Employee</h3>
            <div className="space-y-3">
              {staff
                .filter((s) => s.role === "staff")
                .map((s) => {
                  const total = leaves
                    .filter((l) => l.staffId === s.id && l.status === "Approved")
                    .reduce((a, l) => a + l.days, 0)
                  const maxLeave = s.leaveBalance.annual + s.leaveBalance.sick + s.leaveBalance.unpaid
                  return (
                    <div key={s.id} className="flex items-center gap-3">
                      <Avatar name={s.name} color={s.color} size={6} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-slate-700">{s.name}</span>
                          <span className="text-xs font-semibold text-slate-600">
                            {total}/{maxLeave} days
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${Math.min(100, (total / maxLeave) * 100)}%`,
                              background: s.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
