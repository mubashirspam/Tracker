import type { BadgeColor } from "@/lib/types"

interface BadgeProps {
  label: string
  color?: BadgeColor
}

const COLOR_MAP: Record<BadgeColor, string> = {
  blue: "bg-blue-100 text-blue-700",
  green: "bg-emerald-100 text-emerald-700",
  red: "bg-red-100 text-red-700",
  yellow: "bg-amber-100 text-amber-700",
  purple: "bg-purple-100 text-purple-700",
  teal: "bg-teal-100 text-teal-700",
  gray: "bg-slate-100 text-slate-600",
}

export function Badge({ label, color = "blue" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${COLOR_MAP[color] || COLOR_MAP.gray}`}
    >
      {label}
    </span>
  )
}
