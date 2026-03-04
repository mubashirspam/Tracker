"use client"

import { useState, useMemo } from "react"
import { Download, DollarSign } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar, Badge, KpiCard } from "@/components/ui"
import { formatHours, monthName } from "@/lib/utils"
import type { Staff, TimeLog } from "@/lib/types"

interface PayrollProps {
  user: Staff
  logs: TimeLog[]
  staff: Staff[]
}

const OT_THRESHOLD = 8

export function Payroll({ user, logs, staff }: PayrollProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [currency, setCurrency] = useState("INR")

  const currencySymbol: Record<string, string> = {
    INR: "₹", USD: "$", GBP: "£", EUR: "€", AED: "د.إ",
  }

  const sym = currencySymbol[currency] || "₹"

  const payrollData = useMemo(() => {
    return staff
      .filter((s) => s.role === "staff")
      .map((s) => {
        const monthLogs = logs.filter((l) => {
          const d = new Date(l.date + "T00:00:00")
          return l.staffId === s.id && d.getMonth() === selectedMonth && d.getFullYear() === selectedYear
        })

        const totalHours = monthLogs.reduce((a, l) => a + (l.totalHours || 0), 0)
        const regularHours = monthLogs.reduce((a, l) => a + Math.min(OT_THRESHOLD, l.totalHours || 0), 0)
        const overtimeHours = monthLogs.reduce((a, l) => a + Math.max(0, (l.totalHours || 0) - OT_THRESHOLD), 0)

        const regularPay = regularHours * s.rate
        const overtimePay = overtimeHours * s.rate * 1.5
        const grossPay = regularPay + overtimePay
        const daysWorked = monthLogs.length

        return {
          staff: s,
          daysWorked,
          totalHours,
          regularHours,
          overtimeHours,
          regularPay,
          overtimePay,
          grossPay,
        }
      })
  }, [staff, logs, selectedMonth, selectedYear])

  const totals = useMemo(() => ({
    totalHours: payrollData.reduce((a, r) => a + r.totalHours, 0),
    totalGross: payrollData.reduce((a, r) => a + r.grossPay, 0),
    totalOT: payrollData.reduce((a, r) => a + r.overtimeHours, 0),
    totalDays: payrollData.reduce((a, r) => a + r.daysWorked, 0),
  }), [payrollData])

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll Calculator</h1>
          <p className="text-slate-500 text-sm">
            {monthName(selectedMonth)} {selectedYear} · {payrollData.length} employees
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: T.accent }}
        >
          <Download size={16} /> Export Payslips
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-wrap gap-3 items-center">
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Month</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>{monthName(i)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Year</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
          >
            {["INR", "USD", "GBP", "EUR", "AED"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign} label="Total Payroll"
          value={`${sym}${totals.totalGross.toLocaleString()}`}
          sub="Gross amount" color={T.accent}
        />
        <KpiCard
          icon={DollarSign} label="Total Hours"
          value={formatHours(totals.totalHours)}
          sub="All employees" color={T.success}
        />
        <KpiCard
          icon={DollarSign} label="Overtime Hours"
          value={formatHours(totals.totalOT)}
          sub="Above 8h/day" color={T.warning}
        />
        <KpiCard
          icon={DollarSign} label="Days Worked"
          value={totals.totalDays}
          sub="Total across staff" color={T.purple}
        />
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: T.bg }}>
                {["Employee", "Days", "Total Hours", "Regular", "OT Hours", "Rate/hr", "Regular Pay", "OT Pay", "Gross Pay"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payrollData.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                    No payroll data for this month
                  </td>
                </tr>
              )}
              {payrollData.map((row) => (
                <tr key={row.staff.id} className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={row.staff.name} color={row.staff.color} size={6} />
                      <div>
                        <p className="text-sm font-medium text-slate-700">{row.staff.name}</p>
                        <p className="text-xs text-slate-400">{row.staff.position}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{row.daysWorked}</td>
                  <td className="px-4 py-3 text-sm font-semibold" style={{ color: T.accent }}>
                    {formatHours(row.totalHours)}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{formatHours(row.regularHours)}</td>
                  <td className="px-4 py-3 text-sm">
                    {row.overtimeHours > 0 ? (
                      <span className="text-amber-600 font-semibold">{formatHours(row.overtimeHours)}</span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 font-mono">
                    {sym}{row.staff.rate}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {sym}{row.regularPay.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-amber-600 font-semibold">
                    {row.overtimePay > 0 ? `${sym}${row.overtimePay.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-slate-800">
                    {sym}{row.grossPay.toLocaleString()}
                  </td>
                </tr>
              ))}

              {/* Totals Row */}
              {payrollData.length > 0 && (
                <tr className="border-t-2 border-slate-200" style={{ background: T.bg }}>
                  <td className="px-4 py-3 text-sm font-bold text-slate-700">TOTAL</td>
                  <td className="px-4 py-3 text-sm font-bold text-slate-700">{totals.totalDays}</td>
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: T.accent }}>
                    {formatHours(totals.totalHours)}
                  </td>
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3 text-sm font-bold text-amber-600">
                    {formatHours(totals.totalOT)}
                  </td>
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: T.accent }}>
                    {sym}{totals.totalGross.toLocaleString()}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
