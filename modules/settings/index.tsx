"use client"

import { useState } from "react"
import { Settings, Shield, Bell, Download, Check } from "lucide-react"
import { T } from "@/lib/constants/theme"
import type { SettingsProps } from "@/lib/types"

export function SettingsPage({ user, staff, setStaff }: SettingsProps) {
  const [saved, setSaved] = useState(false)
  const [companyName, setCompanyName] = useState("Acme Corporation")
  const [timezone, setTimezone] = useState("Asia/Kolkata")
  const [currency, setCurrency] = useState("INR")

  const save = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 text-sm">Manage company preferences and policies</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Settings */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Settings size={16} /> Company Settings
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Company Name</label>
              <input
                type="text" value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Working Hours</label>
              <div className="flex gap-2">
                <input type="time" defaultValue="09:00" className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                <span className="flex items-center text-slate-400 text-sm">to</span>
                <input type="time" defaultValue="17:00" className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                <option>Asia/Kolkata</option>
                <option>America/New_York</option>
                <option>Europe/London</option>
                <option>Asia/Dubai</option>
                <option>Asia/Singapore</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                <option>INR</option>
                <option>USD</option>
                <option>GBP</option>
                <option>EUR</option>
                <option>AED</option>
              </select>
            </div>
          </div>
        </div>

        {/* Leave Policy */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Shield size={16} /> Leave Policy
          </h3>
          <div className="space-y-3">
            {[
              ["Annual Leave Days", "annual", 15],
              ["Sick Leave Days", "sick", 10],
              ["Unpaid Leave Days", "unpaid", 5],
            ].map(([label, key, def]) => (
              <div key={key as string}>
                <label className="text-xs font-medium text-slate-500 block mb-1">
                  {label as string} (default)
                </label>
                <input
                  type="number" defaultValue={def as number}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            ))}
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Overtime Threshold</label>
              <select className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm">
                <option>After 8 hours/day</option>
                <option>After 40 hours/week</option>
                <option>Both</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Bell size={16} /> Notifications
          </h3>
          <div className="space-y-3">
            {[
              ["Email on leave approval", true],
              ["Daily summary email", false],
              ["Late arrival alerts", true],
              ["Missing log reminders", true],
            ].map(([label, def]) => (
              <div key={label as string} className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{label as string}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={def as boolean} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Data Export */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Download size={16} /> Data Export
          </h3>
          <div className="space-y-2">
            {[
              ["Full Company Report (Excel)", "Monthly"],
              ["All Staff Timesheets (Excel)", "All Time"],
              ["Leave Summary Report", "This Year"],
              ["Payroll Summary (Excel)", "This Month"],
            ].map(([label, period]) => (
              <button
                key={label}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-blue-200 transition-all group"
              >
                <span className="text-sm text-slate-700">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{period}</span>
                  <Download size={12} className="text-slate-400 group-hover:text-blue-500" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={save}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all"
          style={{ background: saved ? T.success : T.accent }}
        >
          {saved ? (
            <>
              <Check size={14} /> Saved!
            </>
          ) : (
            <>Save Changes</>
          )}
        </button>
      </div>
    </div>
  )
}
