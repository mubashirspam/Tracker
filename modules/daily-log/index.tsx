"use client"

import { useState } from "react"
import { Plus, Search, RefreshCw, Edit2, Trash2 } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge } from "@/components/ui"
import { fmt, formatDate, formatHours, calcHours, statusColor, today, ATTENDANCE_STATUSES } from "@/lib/utils"
import type { DailyLogProps, TimeLog } from "@/lib/types"

interface LogFormState {
  staffId: number
  date: string
  timeIn: string
  timeOut: string
  breakMin: number
  task: string
  status: string
  notes: string
  project: string
}

const EMPTY_FORM = (userId: number): LogFormState => ({
  staffId: userId,
  date: fmt(today),
  timeIn: "09:00",
  timeOut: "17:30",
  breakMin: 30,
  task: "",
  status: "Present",
  notes: "",
  project: "",
})

export function DailyLog({ user, logs, setLogs, staff }: DailyLogProps) {
  const isAdmin = user.role !== "staff"
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState({ search: "", status: "", date: "" })
  const [form, setForm] = useState<LogFormState>(EMPTY_FORM(user.id))
  const [editId, setEditId] = useState<number | null>(null)

  const myLogs = isAdmin ? logs : logs.filter((l) => l.staffId === user.id)

  const filtered = myLogs
    .filter((l) => {
      if (
        filter.search &&
        !l.staffName.toLowerCase().includes(filter.search.toLowerCase()) &&
        !l.task.toLowerCase().includes(filter.search.toLowerCase())
      )
        return false
      if (filter.status && l.status !== filter.status) return false
      if (filter.date && l.date !== filter.date) return false
      return true
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const s = staff.find((x) => x.id === Number(form.staffId))
    const entry: TimeLog = {
      id: editId || Date.now(),
      staffId: Number(form.staffId),
      staffName: s?.name || user.name,
      dept: s?.dept || user.dept,
      date: form.date,
      timeIn: form.timeIn,
      timeOut: form.timeOut,
      breakMin: Number(form.breakMin) || 0,
      totalHours: calcHours(form.timeIn, form.timeOut, Number(form.breakMin) || 0),
      task: form.task,
      status: form.status as TimeLog["status"],
      notes: form.notes,
      project: form.project,
    }

    if (editId) {
      setLogs((prev) => prev.map((l) => (l.id === editId ? entry : l)))
      setEditId(null)
    } else {
      setLogs((prev) => [...prev, entry])
    }

    setForm(EMPTY_FORM(user.id))
    setShowForm(false)
  }

  const startEdit = (log: TimeLog) => {
    setForm({
      staffId: log.staffId,
      date: log.date,
      timeIn: log.timeIn,
      timeOut: log.timeOut,
      breakMin: log.breakMin,
      task: log.task,
      status: log.status,
      notes: log.notes,
      project: log.project || "",
    })
    setEditId(log.id)
    setShowForm(true)
  }

  const deleteLog = (id: number) => setLogs((prev) => prev.filter((l) => l.id !== id))

  const totalHrs = filtered.reduce((a, l) => a + (l.totalHours || 0), 0)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daily Work Log</h1>
          <p className="text-slate-500 text-sm">
            {filtered.length} entries · {formatHours(totalHrs)} total
          </p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "Add Entry"}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">
            {editId ? "Edit Entry" : "New Time Entry"}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {isAdmin && (
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Employee</label>
                <select
                  value={form.staffId}
                  onChange={(e) => setForm({ ...form, staffId: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                >
                  {staff
                    .filter((s) => ["staff", "manager"].includes(s.role))
                    .map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                </select>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Date</label>
              <input
                type="date" value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Time In</label>
              <input
                type="time" value={form.timeIn}
                onChange={(e) => setForm({ ...form, timeIn: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Time Out</label>
              <input
                type="time" value={form.timeOut}
                onChange={(e) => setForm({ ...form, timeOut: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Break (min)</label>
              <input
                type="number" value={form.breakMin}
                onChange={(e) => setForm({ ...form, breakMin: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                min="0" max="120"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                {ATTENDANCE_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Project</label>
              <input
                type="text" value={form.project}
                onChange={(e) => setForm({ ...form, project: e.target.value })}
                placeholder="Project name"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div className="col-span-2 lg:col-span-2">
              <label className="text-xs font-medium text-slate-500 block mb-1">Task Description</label>
              <input
                type="text" value={form.task}
                onChange={(e) => setForm({ ...form, task: e.target.value })}
                placeholder="What did you work on?"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div className="col-span-2 lg:col-span-4 flex items-center justify-between">
              <div className="text-sm font-medium text-slate-600">
                Estimated hours:{" "}
                <span style={{ color: T.accent }} className="font-bold">
                  {formatHours(calcHours(form.timeIn, form.timeOut, Number(form.breakMin) || 0))}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditId(null) }}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg text-white text-sm font-semibold"
                  style={{ background: T.accent }}
                >
                  {editId ? "Update Entry" : "Save Entry"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-40 px-3 py-2 rounded-lg border border-slate-200">
          <Search size={14} className="text-slate-400" />
          <input
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            placeholder="Search name or task..."
            className="flex-1 text-sm outline-none"
          />
        </div>
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
        >
          <option value="">All Status</option>
          {["Present", "WFH", "Half-Day", "Leave", "Absent"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          type="date" value={filter.date}
          onChange={(e) => setFilter({ ...filter, date: e.target.value })}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
        <button
          onClick={() => setFilter({ search: "", status: "", date: "" })}
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-500 flex items-center gap-1"
        >
          <RefreshCw size={12} /> Clear
        </button>
      </div>

      {/* Log Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                {["Date", "Employee", "Time In", "Time Out", "Hours", "Project", "Task", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                    No entries found. Add your first time log!
                  </td>
                </tr>
              )}
              {filtered.map((log) => (
                <tr key={log.id} className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">
                    {formatDate(log.date)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={log.staffName} color={staff.find((s) => s.id === log.staffId)?.color} size={6} />
                      <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                        {log.staffName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 font-mono">{log.timeIn}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 font-mono">{log.timeOut}</td>
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: T.accent }}>
                    {formatHours(log.totalHours)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {log.project || "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate">{log.task}</td>
                  <td className="px-4 py-3">
                    <Badge label={log.status} color={statusColor(log.status)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(log)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => deleteLog(log.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
