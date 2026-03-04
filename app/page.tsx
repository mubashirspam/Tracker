"use client"

import { useState, useEffect } from "react"

import { T } from "@/lib/constants/theme"
import { STAFF_LIST } from "@/lib/constants/staff"
import { generateInitialLogs } from "@/lib/data/mock-logs"
import { generateInitialLeaves } from "@/lib/data/mock-leaves"
import type { Staff, TimeLog, LeaveRequest, Page } from "@/lib/types"

import { LoginPage } from "@/components/auth/login-page"
import { Sidebar } from "@/components/layout/sidebar"
import { TopBar } from "@/components/layout/top-bar"

import { Dashboard } from "@/modules/dashboard"
import { DailyLog } from "@/modules/daily-log"
import { Attendance } from "@/modules/attendance"
import { LeaveTracker } from "@/modules/leave"
import { WeeklySummary } from "@/modules/weekly"
import { Reports } from "@/modules/reports"
import { Payroll } from "@/modules/payroll"
import { Shifts } from "@/modules/shifts"
import { StaffManagement } from "@/modules/staff"
import { SettingsPage } from "@/modules/settings"

export default function App() {
  const [user, setUser] = useState<Staff | null>(null)
  const [page, setPage] = useState<Page>("dashboard")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [staff, setStaff] = useState<Staff[]>(STAFF_LIST)
  const [logs, setLogs] = useState<TimeLog[]>(generateInitialLogs)
  const [leaves, setLeaves] = useState<LeaveRequest[]>(generateInitialLeaves)
  const [notification, setNotification] = useState<string | null>(null)

  // Show notification when leaves are pending (admin/manager)
  useEffect(() => {
    if (user?.role !== "staff") {
      const pending = leaves.filter((l) => l.status === "Pending").length
      if (pending > 0) {
        setNotification(`${pending} leave request${pending > 1 ? "s" : ""} pending approval`)
      }
    }
  }, [leaves, user])

  if (!user) {
    return (
      <LoginPage
        onLogin={(u) => {
          setUser(u)
          setPage("dashboard")
        }}
      />
    )
  }

  const renderPage = () => {
    const common = { user, staff, logs, leaves }

    switch (page) {
      case "dashboard":
        return <Dashboard {...common} setPage={setPage} />
      case "daily-log":
        return <DailyLog {...common} setLogs={setLogs} />
      case "attendance":
        return <Attendance {...common} />
      case "leave":
        return <LeaveTracker {...common} setLeaves={setLeaves} />
      case "weekly":
        return <WeeklySummary {...common} />
      case "reports":
        return <Reports {...common} />
      case "payroll":
        return <Payroll user={user} logs={logs} staff={staff} />
      case "shifts":
        return <Shifts staff={staff} />
      case "staff":
        return <StaffManagement user={user} staff={staff} setStaff={setStaff} />
      case "settings":
        return <SettingsPage user={user} staff={staff} setStaff={setStaff} />
      default:
        return <Dashboard {...common} setPage={setPage} />
    }
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        fontFamily: "system-ui,-apple-system,sans-serif",
        background: T.bg,
      }}
    >
      <Sidebar
        user={user}
        page={page}
        setPage={setPage}
        onLogout={() => {
          setUser(null)
          setPage("dashboard")
        }}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <TopBar
          user={user}
          page={page}
          notification={notification}
          setPage={setPage}
          setNotification={setNotification}
        />

        <div style={{ flex: 1, overflowY: "auto" }}>{renderPage()}</div>
      </div>
    </div>
  )
}
