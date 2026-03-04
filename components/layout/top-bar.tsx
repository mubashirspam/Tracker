"use client"

import { Bell } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { Avatar } from "@/components/ui/avatar"
import { PAGE_TITLES } from "@/lib/utils"
import type { TopBarProps } from "@/lib/types"

export function TopBar({ user, page, notification, setPage, setNotification }: TopBarProps) {
  return (
    <div
      style={{
        background: "white",
        borderBottom: `1px solid ${T.border}`,
        padding: "0 24px",
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 13, color: T.muted }}>
          {PAGE_TITLES[page] || ""}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {notification && user?.role !== "staff" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: T.warningLight,
              color: T.warning,
              padding: "5px 12px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
            onClick={() => {
              setPage("leave")
              setNotification(null)
            }}
          >
            <Bell size={12} />
            {notification}
          </div>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 10px",
            borderRadius: 10,
            background: T.bg,
          }}
        >
          <Avatar name={user.name} color={user.color} size={6} />
          <span style={{ fontSize: 13, fontWeight: 600, color: T.text }}>
            {user.name.split(" ")[0]}
          </span>
          <span
            style={{
              fontSize: 11,
              color: T.muted,
              background: "white",
              padding: "2px 7px",
              borderRadius: 6,
              border: `1px solid ${T.border}`,
              textTransform: "capitalize",
            }}
          >
            {user.role}
          </span>
        </div>
      </div>
    </div>
  )
}
