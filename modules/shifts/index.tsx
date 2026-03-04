"use client"

import { useState } from "react"
import { Plus, Edit2, Trash2, Clock } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { SHIFTS } from "@/lib/constants/shifts"
import { Avatar, Badge } from "@/components/ui"
import { fmt, addDays, getWeekStart, today } from "@/lib/utils"
import type { ShiftsProps, Shift } from "@/lib/types"

interface ShiftAssignment {
  staffId: number
  shiftId: number
  date: string
}

export function Shifts({ staff }: ShiftsProps) {
  const [shifts, setShifts] = useState<Shift[]>(SHIFTS)
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: "", time: "", color: "#3b82f6" })
  const [editId, setEditId] = useState<number | null>(null)

  const weekStart = getWeekStart(fmt(today))
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  const staffList = staff.filter((s) => s.role === "staff")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editId) {
      setShifts((prev) =>
        prev.map((s) => (s.id === editId ? { ...s, name: form.name, time: form.time, color: form.color } : s))
      )
      setEditId(null)
    } else {
      setShifts((prev) => [...prev, { id: Date.now(), name: form.name, time: form.time, color: form.color }])
    }
    setForm({ name: "", time: "", color: "#3b82f6" })
    setShowForm(false)
  }

  const startEdit = (shift: Shift) => {
    setForm({ name: shift.name, time: shift.time, color: shift.color })
    setEditId(shift.id)
    setShowForm(true)
  }

  const deleteShift = (id: number) => {
    setShifts((prev) => prev.filter((s) => s.id !== id))
    setAssignments((prev) => prev.filter((a) => a.shiftId !== id))
  }

  const assignShift = (staffId: number, date: string, shiftId: number) => {
    setAssignments((prev) => {
      const filtered = prev.filter((a) => !(a.staffId === staffId && a.date === date))
      if (shiftId === 0) return filtered
      return [...filtered, { staffId, shiftId, date }]
    })
  }

  const getAssignment = (staffId: number, date: string): Shift | null => {
    const a = assignments.find((a) => a.staffId === staffId && a.date === date)
    if (!a) return null
    return shifts.find((s) => s.id === a.shiftId) || null
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shift Scheduler</h1>
          <p className="text-slate-500 text-sm">{shifts.length} shift types · {staffList.length} staff</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: "", time: "", color: "#3b82f6" }) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "Add Shift"}
        </button>
      </div>

      {/* Add/Edit Shift Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">{editId ? "Edit Shift" : "New Shift Type"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Shift Name</label>
              <input
                type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Morning Shift"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Time Range</label>
              <input
                type="text" value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="e.g. 07:00 - 15:00"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Color</label>
              <input
                type="color" value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button" onClick={() => { setShowForm(false); setEditId(null) }}
                className="px-4 py-2 rounded-lg text-sm text-slate-600 border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-lg text-white text-sm font-semibold"
                style={{ background: T.accent }}
              >
                {editId ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Shift Types */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {shifts.map((shift) => (
          <div
            key={shift.id}
            className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border border-slate-100"
            style={{ borderLeftColor: shift.color }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: shift.color }} />
                <span className="font-bold text-sm text-slate-800">{shift.name}</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => startEdit(shift)}
                  className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <Edit2 size={12} />
                </button>
                <button
                  onClick={() => deleteShift(shift.id)}
                  className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-mono">{shift.time}</p>
          </div>
        ))}
      </div>

      {/* Weekly Assignment Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">Weekly Shift Assignments</h3>
          <p className="text-xs text-slate-400">Click a cell to assign or change shift</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-40">
                  Employee
                </th>
                {weekDates.map((d, i) => (
                  <th key={d} className="text-center px-3 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-28">
                    <div>{dayLabels[i]}</div>
                    <div className="text-[10px] font-normal text-slate-400">
                      {new Date(d + "T00:00:00").getDate()}/{new Date(d + "T00:00:00").getMonth() + 1}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staffList.map((s) => (
                <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={s.name} color={s.color} size={6} />
                      <span className="text-sm font-medium text-slate-700">{s.name}</span>
                    </div>
                  </td>
                  {weekDates.map((d) => {
                    const assigned = getAssignment(s.id, d)
                    return (
                      <td key={d} className="text-center px-2 py-2">
                        <select
                          value={assigned?.id || 0}
                          onChange={(e) => assignShift(s.id, d, Number(e.target.value))}
                          className="w-full px-2 py-1.5 rounded-lg text-xs border border-slate-200 text-center"
                          style={assigned ? { background: assigned.color + "15", borderColor: assigned.color + "40", color: assigned.color } : undefined}
                        >
                          <option value={0}>—</option>
                          {shifts.map((sh) => (
                            <option key={sh.id} value={sh.id}>{sh.name}</option>
                          ))}
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
