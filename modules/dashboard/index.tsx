"use client"

import { Clock, Users, Coffee, Award, Plus } from "lucide-react"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge, KpiCard } from "@/components/ui"
import { fmt, daysAgo, formatDate, formatHours, monthName, statusColor, leaveStatusColor, today } from "@/lib/utils"
import type { DashboardProps } from "@/lib/types"

export function Dashboard({ user, staff, logs, leaves, setPage }: DashboardProps) {
  const isAdmin = user.role !== "staff"
  const myLogs = isAdmin ? logs : logs.filter((l) => l.staffId === user.id)
  const myLeaves = isAdmin ? leaves : leaves.filter((l) => l.staffId === user.id)

  const todayStr = fmt(today)
  const todayLogs = logs.filter((l) => l.date === todayStr)
  const pendingLeaves = leaves.filter((l) => l.status === "Pending")
  const totalHours = myLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
  const presentToday = todayLogs.filter(
    (l) => l.status === "Present" || l.status === "WFH"
  ).length

  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = daysAgo(6 - i)
    const dayLogs = isAdmin
      ? logs.filter((l) => l.date === d)
      : logs.filter((l) => l.date === d && l.staffId === user.id)
    return {
      day: new Date(d + "T00:00:00").toLocaleDateString("en", { weekday: "short" }),
      hours: +dayLogs.reduce((a, l) => a + (l.totalHours || 0), 0).toFixed(1),
    }
  })

  const monthlyData = Array.from({ length: 12 }, (_, m) => {
    const present = logs.filter((l) => {
      const d = new Date(l.date + "T00:00:00")
      return d.getMonth() === m
    }).length
    const leave = leaves.filter((l) => {
      const d = new Date(l.startDate + "T00:00:00")
      return d.getMonth() === m && l.status === "Approved"
    }).length
    return { month: monthName(m), present, leave }
  })

  const statusData = [
    { name: "Present", value: logs.filter((l) => l.status === "Present").length, color: T.success },
    { name: "WFH", value: logs.filter((l) => l.status === "WFH").length, color: T.accent },
    { name: "Half-Day", value: logs.filter((l) => l.status === "Half-Day").length, color: T.warning },
    {
      name: "Leave",
      value: leaves.filter((l) => l.status === "Approved").reduce((a, l) => a + l.days, 0),
      color: T.purple,
    },
  ].filter((d) => d.value > 0)

  const recentLogs = [...(isAdmin ? logs : logs.filter((l) => l.staffId === user.id))]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const staffCount = staff.filter((s) => s.role === "staff").length

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good {new Date().getHours() < 12 ? "Morning" : "Afternoon"},{" "}
            {user.name.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </div>
        <button
          onClick={() => setPage("daily-log")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Plus size={16} /> Log Today
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={Clock} label="Total Hours Logged" value={formatHours(totalHours)}
          sub="All time" color={T.accent} trend={8}
        />
        <KpiCard
          icon={Users}
          label={isAdmin ? "Present Today" : "Days Present"}
          value={isAdmin ? `${presentToday}/${staffCount}` : myLogs.filter((l) => l.status === "Present").length}
          sub={isAdmin ? "staff in office" : "this month"}
          color={T.success} trend={3}
        />
        <KpiCard
          icon={Coffee} label="Pending Leaves"
          value={isAdmin ? pendingLeaves.length : myLeaves.filter((l) => l.status === "Pending").length}
          sub="Awaiting approval" color={T.warning}
        />
        <KpiCard
          icon={Award} label="Avg Hours/Day"
          value={myLogs.length ? (totalHours / myLogs.length).toFixed(1) + "h" : "—"}
          sub="Working average" color={T.purple} trend={2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Hours This Week</h3>
            <Badge label="Last 7 days" color="blue" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="hGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.accent} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={T.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Area type="monotone" dataKey="hours" stroke={T.accent} strokeWidth={2.5} fill="url(#hGrad)" dot={{ fill: T.accent, strokeWidth: 2, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status Pie */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">Attendance Breakdown</h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: "none" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {statusData.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-slate-600">{s.name}</span>
                </div>
                <span className="font-semibold text-slate-700">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Recent Activity</h3>
            <button onClick={() => setPage("daily-log")} className="text-xs font-medium" style={{ color: T.accent }}>
              View all →
            </button>
          </div>
          <div className="space-y-3">
            {recentLogs.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-4">
                No entries yet. Start logging your time!
              </p>
            )}
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: T.bg }}>
                <Avatar name={log.staffName} color={staff.find((s) => s.id === log.staffId)?.color} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{log.staffName}</p>
                  <p className="text-xs text-slate-400 truncate">{log.task}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-slate-600">{formatHours(log.totalHours)}</p>
                  <Badge label={log.status} color={statusColor(log.status)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leave Requests */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Leave Requests</h3>
            <button onClick={() => setPage("leave")} className="text-xs font-medium" style={{ color: T.accent }}>
              Manage →
            </button>
          </div>
          <div className="space-y-3">
            {(isAdmin ? leaves : myLeaves).slice(0, 5).map((lv) => (
              <div key={lv.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: T.bg }}>
                <Avatar name={lv.staffName} color={staff.find((s) => s.id === lv.staffId)?.color} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700">
                    {isAdmin ? lv.staffName : lv.type}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatDate(lv.startDate)} · {lv.days}d
                  </p>
                </div>
                <Badge label={lv.status} color={leaveStatusColor(lv.status)} />
              </div>
            ))}
            {(isAdmin ? leaves : myLeaves).length === 0 && (
              <p className="text-slate-400 text-sm text-center py-4">No leave requests</p>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Trend (admin only) */}
      {isAdmin && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">Monthly Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: T.muted }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Legend />
              <Bar dataKey="present" name="Present Days" fill={T.success} radius={[4, 4, 0, 0]} />
              <Bar dataKey="leave" name="Leave Days" fill={T.warning} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
