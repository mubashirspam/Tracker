"use client"

import { useState } from "react"
import { Plus, Edit2, Trash2, Search } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge } from "@/components/ui"
import type { StaffManagementProps, Staff } from "@/lib/types"

interface StaffFormState {
  name: string
  email: string
  password: string
  role: string
  dept: string
  position: string
  rate: number
  color: string
  annualLeave: number
  sickLeave: number
  unpaidLeave: number
}

const EMPTY_FORM: StaffFormState = {
  name: "", email: "", password: "staff123", role: "staff",
  dept: "", position: "", rate: 400, color: "#3b82f6",
  annualLeave: 15, sickLeave: 10, unpaidLeave: 5,
}

const DEPARTMENTS = ["Operations", "Finance", "HR", "IT", "Marketing", "Management", "Executive"]
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316", "#ec4899"]

export function StaffManagement({ user, staff, setStaff }: StaffManagementProps) {
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState("")
  const [form, setForm] = useState<StaffFormState>(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)

  const filtered = staff.filter((s) =>
    !search ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.dept.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const avatar = form.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()

    if (editId) {
      setStaff((prev) =>
        prev.map((s) =>
          s.id === editId
            ? {
                ...s, name: form.name, email: form.email, password: form.password,
                role: form.role as Staff["role"], dept: form.dept, position: form.position,
                rate: form.rate, color: form.color, avatar,
                leaveBalance: { annual: form.annualLeave, sick: form.sickLeave, unpaid: form.unpaidLeave },
              }
            : s
        )
      )
      setEditId(null)
    } else {
      const newStaff: Staff = {
        id: Date.now(),
        name: form.name, email: form.email, password: form.password,
        role: form.role as Staff["role"], dept: form.dept, position: form.position,
        rate: form.rate, color: form.color, avatar,
        leaveBalance: { annual: form.annualLeave, sick: form.sickLeave, unpaid: form.unpaidLeave },
      }
      setStaff((prev) => [...prev, newStaff])
    }
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const startEdit = (s: Staff) => {
    setForm({
      name: s.name, email: s.email, password: s.password, role: s.role,
      dept: s.dept, position: s.position, rate: s.rate, color: s.color,
      annualLeave: s.leaveBalance.annual, sickLeave: s.leaveBalance.sick, unpaidLeave: s.leaveBalance.unpaid,
    })
    setEditId(s.id)
    setShowForm(true)
  }

  const deleteStaff = (id: number) => {
    if (id === user.id) return
    setStaff((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
          <p className="text-slate-500 text-sm">{staff.length} total members</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm(EMPTY_FORM) }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "Add Employee"}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">{editId ? "Edit Employee" : "New Employee"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Full Name</label>
              <input
                type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Email</label>
              <input
                type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="john@acme.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Password</label>
              <input
                type="text" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                {["staff", "manager", "admin"].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Department</label>
              <select
                value={form.dept}
                onChange={(e) => setForm({ ...form, dept: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                <option value="">Select...</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Position</label>
              <input
                type="text" value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                placeholder="Job title"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Hourly Rate</label>
              <input
                type="number" value={form.rate}
                onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" min="0"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Color</label>
              <div className="flex gap-1.5 flex-wrap">
                {COLORS.map((c) => (
                  <button
                    key={c} type="button"
                    onClick={() => setForm({ ...form, color: c })}
                    className={`w-7 h-7 rounded-full transition-all ${form.color === c ? "ring-2 ring-offset-2" : ""}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Annual Leave</label>
              <input
                type="number" value={form.annualLeave}
                onChange={(e) => setForm({ ...form, annualLeave: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" min="0"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Sick Leave</label>
              <input
                type="number" value={form.sickLeave}
                onChange={(e) => setForm({ ...form, sickLeave: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" min="0"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Unpaid Leave</label>
              <input
                type="number" value={form.unpaidLeave}
                onChange={(e) => setForm({ ...form, unpaidLeave: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" min="0"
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
                {editId ? "Update" : "Add Employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200">
          <Search size={14} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="flex-1 text-sm outline-none"
          />
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                {["Employee", "Email", "Department", "Position", "Role", "Rate/hr", "Leave Balance", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={s.name} color={s.color} size={7} />
                      <span className="text-sm font-medium text-slate-700">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500 font-mono">{s.email}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{s.dept}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{s.position}</td>
                  <td className="px-4 py-3">
                    <Badge
                      label={s.role}
                      color={s.role === "admin" ? "red" : s.role === "manager" ? "yellow" : "blue"}
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-slate-600">₹{s.rate}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    A:{s.leaveBalance.annual} · S:{s.leaveBalance.sick} · U:{s.leaveBalance.unpaid}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(s)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 size={13} />
                      </button>
                      {s.id !== user.id && (
                        <button
                          onClick={() => deleteStaff(s.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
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
