// ─── CORE DOMAIN TYPES ─────────────────────────────────────────────────────────

export interface LeaveBalance {
  annual: number
  sick: number
  unpaid: number
}

export interface Staff {
  id: number
  name: string
  email: string
  password: string
  role: UserRole
  dept: string
  position: string
  rate: number
  avatar: string
  leaveBalance: LeaveBalance
  color: string
}

export type UserRole = "admin" | "manager" | "staff"

export type AttendanceStatus =
  | "Present"
  | "WFH"
  | "Half-Day"
  | "Leave"
  | "Absent"
  | "Public Holiday"

export type LeaveStatus = "Approved" | "Pending" | "Rejected" | "Cancelled"

export type LeaveType =
  | "Annual Leave"
  | "Sick Leave"
  | "Unpaid Leave"
  | "Maternity/Paternity"
  | "Study Leave"
  | "Emergency"
  | "Public Holiday"
  | "WFH Day"
  | "Compensatory"

export interface TimeLog {
  id: number
  staffId: number
  staffName: string
  dept: string
  date: string
  timeIn: string
  timeOut: string
  breakMin: number
  totalHours: number
  task: string
  status: AttendanceStatus
  notes: string
  project: string
}

export interface LeaveRequest {
  id: number
  staffId: number
  staffName: string
  dept: string
  type: string
  startDate: string
  endDate: string
  days: number
  reason: string
  approvedBy: string
  status: LeaveStatus
}

export interface Shift {
  id: number
  name: string
  time: string
  color: string
}

export type Page =
  | "dashboard"
  | "daily-log"
  | "attendance"
  | "leave"
  | "weekly"
  | "reports"
  | "payroll"
  | "shifts"
  | "staff"
  | "settings"

// ─── COMPONENT PROP TYPES ──────────────────────────────────────────────────────

export interface ModuleProps {
  user: Staff
  staff: Staff[]
  logs: TimeLog[]
  leaves: LeaveRequest[]
}

export interface DailyLogProps extends ModuleProps {
  setLogs: React.Dispatch<React.SetStateAction<TimeLog[]>>
}

export interface LeaveTrackerProps extends ModuleProps {
  setLeaves: React.Dispatch<React.SetStateAction<LeaveRequest[]>>
}

export interface DashboardProps extends ModuleProps {
  setPage: (page: Page) => void
}

export interface StaffManagementProps {
  user: Staff
  staff: Staff[]
  setStaff: React.Dispatch<React.SetStateAction<Staff[]>>
}

export interface SettingsProps {
  user: Staff
  staff: Staff[]
  setStaff: React.Dispatch<React.SetStateAction<Staff[]>>
}

export interface ShiftsProps {
  staff: Staff[]
}

export interface SidebarProps {
  user: Staff
  page: Page
  setPage: (page: Page) => void
  onLogout: () => void
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
}

export interface TopBarProps {
  user: Staff
  page: Page
  notification: string | null
  setPage: (page: Page) => void
  setNotification: (n: string | null) => void
}

export type BadgeColor =
  | "blue"
  | "green"
  | "red"
  | "yellow"
  | "purple"
  | "teal"
  | "gray"
