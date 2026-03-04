"use client"

import { useState } from "react"
import { Plus, Check, X, Coffee, AlertCircle, Star, Trash2 } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge, KpiCard } from "@/components/ui"
import { fmt, formatDate, leaveStatusColor, calcWorkingDays, today, LEAVE_TYPES } from "@/lib/utils"
import type { LeaveTrackerProps, LeaveRequest } from "@/lib/types"

interface LeaveFormState {
  staffId: number
  type: string
  startDate: string
  endDate: string
  reason: string
}

export function LeaveTracker({ user, leaves, setLeaves, staff }: LeaveTrackerProps) {
  const isAdmin = user.role !== "staff"
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState("")
  const [form, setForm] = useState<LeaveFormState>({
    staffId: user.id,
    type: "Annual Leave",
    startDate: fmt(today),
    endDate: fmt(today),
    reason: "",
  })

  const myLeaves = isAdmin ? leaves : leaves.filter((l) => l.staffId === user.id)
  const filtered = myLeaves.filter((l) => !filterStatus || l.status === filterStatus)

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault()
    const s = staff.find((x) => x.id === Number(form.staffId))
    const days = calcWorkingDays(form.startDate, form.endDate)

    const newLeave: LeaveRequest = {
      id: Date.now(),
      staffId: Number(form.staffId),
      staffName: s?.name || user.name,
      dept: s?.dept || user.dept,
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
      approvedBy: "",
      status: "Pending",
    }

    setLeaves((prev) => [...prev, newLeave])
    setForm({ staffId: user.id, type: "Annual Leave", startDate: fmt(today), endDate: fmt(today), reason: "" })
    setShowForm(false)
  }

  const updateStatus = (id: number, status: "Approved" | "Rejected") => {
    setLeaves((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status, approvedBy: user.name } : l))
    )
  }

  const deleteLeave = (id: number) => setLeaves((prev) => prev.filter((l) => l.id !== id))

  // Leave summary per staff
  const summary = staff
    .filter((s) => s.role === "staff")
    .map((s) => {
      const sLeaves = leaves.filter((l) => l.staffId === s.id && l.status === "Approved")
      const annual = sLeaves.filter((l) => l.type === "Annual Leave").reduce((a, l) => a + l.days, 0)
      const sick = sLeaves.filter((l) => l.type === "Sick Leave").reduce((a, l) => a + l.days, 0)
      const other = sLeaves
        .filter((l) => l.type !== "Annual Leave" && l.type !== "Sick Leave")
        .reduce((a, l) => a + l.days, 0)
      return {
        ...s,
        usedAnnual: annual,
        usedSick: sick,
        usedOther: other,
        remAnnual: s.leaveBalance.annual - annual,
        remSick: s.leaveBalance.sick - sick,
      }
    })

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Tracker</h1>
          <p className="text-slate-500 text-sm">
            {leaves.filter((l) => l.status === "Pending").length} pending approvals
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "Apply Leave"}
        </button>
      </div>

      {/* Apply Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">Apply for Leave</h3>
          <form onSubmit={handleApply} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {isAdmin && (
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Employee</label>
                <select
                  value={form.staffId}
                  onChange={(e) => setForm({ ...form, staffId: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                >
                  {staff.filter((s) => s.role === "staff").map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Leave Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                {LEAVE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Start Date</label>
              <input
                type="date" value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">End Date</label>
              <input
                type="date" value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div className="col-span-2 lg:col-span-4">
              <label className="text-xs font-medium text-slate-500 block mb-1">Reason</label>
              <input
                type="text" value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Brief reason for leave"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" required
              />
            </div>
            <div className="col-span-2 lg:col-span-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Working days:{" "}
                <strong style={{ color: T.accent }}>
                  {calcWorkingDays(form.startDate, form.endDate)} days
                </strong>
              </p>
              <div className="flex gap-2">
                <button
                  type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg text-white text-sm font-semibold"
                  style={{ background: T.accent }}
                >
                  Submit Application
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Leave Balance (staff view) */}
      {!isAdmin && (
        <div className="grid grid-cols-3 gap-4">
          <KpiCard
            icon={Coffee} label="Annual Leave"
            value={`${user.leaveBalance.annual - leaves.filter((l) => l.staffId === user.id && l.type === "Annual Leave" && l.status === "Approved").reduce((a, l) => a + l.days, 0)} days`}
            sub="Remaining" color={T.success}
          />
          <KpiCard
            icon={AlertCircle} label="Sick Leave"
            value={`${user.leaveBalance.sick - leaves.filter((l) => l.staffId === user.id && l.type === "Sick Leave" && l.status === "Approved").reduce((a, l) => a + l.days, 0)} days`}
            sub="Remaining" color={T.warning}
          />
          <KpiCard
            icon={Star} label="Pending"
            value={leaves.filter((l) => l.staffId === user.id && l.status === "Pending").length}
            sub="Awaiting approval" color={T.purple}
          />
        </div>
      )}

      {/* Leave Balance Table (admin) */}
      {isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800">Leave Balance Summary</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: T.bg }}>
                  {["Employee", "Dept", "Annual (Used/Total)", "Sick (Used/Total)", "Other Used", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.id} className="border-t border-slate-50 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={s.name} color={s.color} size={7} />
                        <span className="text-sm font-medium">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{s.dept}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 max-w-24">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${Math.min(100, (s.usedAnnual / s.leaveBalance.annual) * 100)}%`,
                              background: s.remAnnual > 3 ? T.success : s.remAnnual > 0 ? T.warning : T.danger,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          {s.usedAnnual}/{s.leaveBalance.annual}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 max-w-24">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${Math.min(100, (s.usedSick / s.leaveBalance.sick) * 100)}%`,
                              background: s.remSick > 3 ? T.success : s.remSick > 0 ? T.warning : T.danger,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          {s.usedSick}/{s.leaveBalance.sick}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{s.usedOther}d</td>
                    <td className="px-4 py-3">
                      <Badge
                        label={s.remAnnual > 5 ? "Healthy" : s.remAnnual > 0 ? "Low" : "Exhausted"}
                        color={s.remAnnual > 5 ? "green" : s.remAnnual > 0 ? "yellow" : "red"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {["", "Pending", "Approved", "Rejected"].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === s
                ? "bg-blue-100 text-blue-700"
                : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                {["Employee", "Type", "From", "To", "Days", "Reason", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                    No leave requests found.
                  </td>
                </tr>
              )}
              {filtered.map((lv) => (
                <tr key={lv.id} className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={lv.staffName} color={staff.find((s) => s.id === lv.staffId)?.color} size={6} />
                      <span className="text-sm font-medium text-slate-700">{lv.staffName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{lv.type}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{formatDate(lv.startDate)}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{formatDate(lv.endDate)}</td>
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: T.accent }}>{lv.days}</td>
                  <td className="px-4 py-3 text-sm text-slate-500 max-w-xs truncate">{lv.reason}</td>
                  <td className="px-4 py-3">
                    <Badge label={lv.status} color={leaveStatusColor(lv.status)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {isAdmin && lv.status === "Pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(lv.id, "Approved")}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            onClick={() => updateStatus(lv.id, "Rejected")}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => deleteLeave(lv.id)}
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
