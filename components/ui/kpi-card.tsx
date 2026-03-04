import type { LucideIcon } from "lucide-react"
import { TrendingUp } from "lucide-react"

interface KpiCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  sub?: string
  color: string
  trend?: number
}

export function KpiCard({ icon: Icon, label, value, sub, color, trend }: KpiCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-start gap-4">
      <div className="p-3 rounded-xl flex-shrink-0" style={{ background: color + "20" }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
      {trend != null && (
        <div
          className={`text-xs font-semibold flex items-center gap-0.5 ${
            trend > 0 ? "text-emerald-600" : "text-red-500"
          }`}
        >
          <TrendingUp size={12} />
          {trend > 0 ? "+" : ""}
          {trend}%
        </div>
      )}
    </div>
  )
}
