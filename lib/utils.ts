import type { AttendanceStatus, BadgeColor, LeaveStatus } from "@/lib/types"

// ─── DATE UTILITIES ────────────────────────────────────────────────────────────

export const today = new Date()

export function fmt(d: Date): string {
  return d.toISOString().split("T")[0]
}

export function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return fmt(d)
}

export function formatDate(d: string | null | undefined): string {
  if (!d) return "—"
  const dt = new Date(d + "T00:00:00")
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

export function getWeekStart(date: string): string {
  const d = new Date(date + "T00:00:00")
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return fmt(d)
}

export function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + "T00:00:00")
  d.setDate(d.getDate() + n)
  return fmt(d)
}

export function monthName(m: number): string {
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m]
}

// ─── FORMAT UTILITIES ──────────────────────────────────────────────────────────

export function formatHours(h: number | null | undefined): string {
  if (!h) return "0h 0m"
  const hrs = Math.floor(h)
  const min = Math.round((h - hrs) * 60)
  return `${hrs}h ${min}m`
}

export function calcHours(timeIn: string, timeOut: string, breakMin: number): number {
  const [ih, im] = timeIn.split(":").map(Number)
  const [oh, om] = timeOut.split(":").map(Number)
  const total = (oh * 60 + om) - (ih * 60 + im) - breakMin
  return Math.max(0, total / 60)
}

export function calcWorkingDays(start: string, end: string): number {
  const startD = new Date(start + "T00:00:00")
  const endD = new Date(end + "T00:00:00")
  let count = 0
  const cur = new Date(startD)
  while (cur <= endD) {
    const day = cur.getDay()
    if (day !== 0 && day !== 6) count++
    cur.setDate(cur.getDate() + 1)
  }
  return count
}

// ─── STATUS → COLOR MAPPING ────────────────────────────────────────────────────

const STATUS_COLOR_MAP: Record<string, BadgeColor> = {
  Present: "green",
  WFH: "blue",
  "Half-Day": "yellow",
  Leave: "purple",
  Absent: "red",
  "Public Holiday": "teal",
}

const LEAVE_STATUS_COLOR_MAP: Record<string, BadgeColor> = {
  Approved: "green",
  Pending: "yellow",
  Rejected: "red",
  Cancelled: "gray",
}

export function statusColor(s: AttendanceStatus | string): BadgeColor {
  return STATUS_COLOR_MAP[s] || "gray"
}

export function leaveStatusColor(s: LeaveStatus | string): BadgeColor {
  return LEAVE_STATUS_COLOR_MAP[s] || "gray"
}

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────

export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  "Present", "WFH", "Half-Day", "Leave", "Absent", "Public Holiday",
]

export const LEAVE_TYPES = [
  "Annual Leave", "Sick Leave", "Unpaid Leave", "Maternity/Paternity",
  "Study Leave", "Emergency", "Public Holiday", "WFH Day", "Compensatory",
] as const

export const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  "daily-log": "Daily Work Log",
  attendance: "Attendance Calendar",
  leave: "Leave Tracker",
  weekly: "Weekly Summary",
  reports: "Reports & Analytics",
  payroll: "Payroll Calculator",
  shifts: "Shift Scheduler",
  staff: "Staff Management",
  settings: "Settings",
}
