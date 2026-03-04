export const T = {
  sidebar: "#0c1220",
  sidebarHover: "#1a2640",
  sidebarActive: "#1e3a5f",
  accent: "#3b82f6",
  accentHover: "#2563eb",
  accentLight: "#dbeafe",
  success: "#10b981",
  successLight: "#d1fae5",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  danger: "#ef4444",
  dangerLight: "#fee2e2",
  purple: "#8b5cf6",
  purpleLight: "#ede9fe",
  teal: "#14b8a6",
  tealLight: "#ccfbf1",
  bg: "#f1f5f9",
  card: "#ffffff",
  border: "#e2e8f0",
  text: "#0f172a",
  muted: "#64748b",
  subtle: "#94a3b8",
} as const

export type ThemeKey = keyof typeof T

export const CHART_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#ec4899",
] as const
