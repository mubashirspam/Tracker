"use client"

import {
  Home, Clock, Calendar, Coffee, BarChart2, FileText,
  DollarSign, Zap, Users, Settings, LogOut, ChevronLeft, ChevronRight,
} from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar } from "@/components/ui/avatar"
import type { SidebarProps, Page, UserRole } from "@/lib/types"
import type { LucideIcon } from "lucide-react"

interface NavItem {
  id: Page
  icon: LucideIcon
  label: string
  roles: UserRole[]
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard",  icon: Home,       label: "Dashboard",     roles: ["admin", "manager", "staff"] },
  { id: "daily-log",  icon: Clock,      label: "Daily Log",     roles: ["admin", "manager", "staff"] },
  { id: "attendance", icon: Calendar,   label: "Attendance",    roles: ["admin", "manager", "staff"] },
  { id: "leave",      icon: Coffee,     label: "Leave Tracker", roles: ["admin", "manager", "staff"] },
  { id: "weekly",     icon: BarChart2,  label: "Weekly View",   roles: ["admin", "manager", "staff"] },
  { id: "reports",    icon: FileText,   label: "Reports",       roles: ["admin", "manager"] },
  { id: "payroll",    icon: DollarSign, label: "Payroll",       roles: ["admin", "manager"] },
  { id: "shifts",     icon: Zap,        label: "Shifts",        roles: ["admin", "manager"] },
  { id: "staff",      icon: Users,      label: "Staff Mgmt",    roles: ["admin"] },
  { id: "settings",   icon: Settings,   label: "Settings",      roles: ["admin"] },
]

export function Sidebar({ user, page, setPage, onLogout, collapsed, setCollapsed }: SidebarProps) {
  const visibleNav = NAV_ITEMS.filter((n) => n.roles.includes(user.role))

  return (
    <div
      className="flex flex-col h-full transition-all duration-300"
      style={{
        width: collapsed ? 64 : 240,
        background: T.sidebar,
        flexShrink: 0,
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5 border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)", minHeight: 64 }}
      >
        <div
          className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center"
          style={{ background: T.accent }}
        >
          <Clock size={16} className="text-white" />
        </div>
        {!collapsed && (
          <span className="text-white font-bold text-sm tracking-tight whitespace-nowrap">
            TimeTrack Pro
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-slate-500 hover:text-slate-300 transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* User Badge */}
      {!collapsed && (
        <div className="mx-3 my-3 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.05)" }}>
          <div className="flex items-center gap-2.5">
            <Avatar name={user.name} color={user.color} size={8} />
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.name}</p>
              <p className="text-slate-400 text-xs capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 overflow-y-auto space-y-0.5">
        {visibleNav.map((item) => {
          const active = page === item.id
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group"
              style={{
                background: active ? T.sidebarActive : "transparent",
                color: active ? "#fff" : "#94a3b8",
              }}
            >
              <item.icon
                size={16}
                className="flex-shrink-0"
                style={{ color: active ? T.accent : undefined }}
              />
              {!collapsed && (
                <span className="font-medium whitespace-nowrap">{item.label}</span>
              )}
              {!collapsed && active && (
                <div
                  className="ml-auto w-1.5 h-1.5 rounded-full"
                  style={{ background: T.accent }}
                />
              )}
            </button>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-red-900/30 transition-all text-sm"
        >
          <LogOut size={16} className="flex-shrink-0" />
          {!collapsed && <span className="font-medium">Sign Out</span>}
        </button>
      </div>
    </div>
  )
}
