"use client"

import { useState } from "react"
import { Clock, Eye } from "lucide-react"
import { T } from "@/lib/constants/theme"
import { STAFF_LIST } from "@/lib/constants/staff"
import type { Staff } from "@/lib/types"

interface LoginPageProps {
  onLogin: (user: Staff) => void
}

const DEMO_ACCOUNTS = [
  { label: "CEO / Admin", email: "admin@acme.com", pass: "admin123", color: T.danger },
  { label: "Manager", email: "manager@acme.com", pass: "manager123", color: T.warning },
  { label: "Staff (Alice)", email: "alice@acme.com", pass: "staff123", color: T.accent },
]

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    setTimeout(() => {
      const user = STAFF_LIST.find(
        (u) => u.email === email.trim() && u.password === password
      )
      if (user) {
        onLogin(user)
      } else {
        setError("Invalid email or password. Try the demo accounts below.")
        setLoading(false)
      }
    }, 600)
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#0c1220" }}>
      {/* Left Panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12"
        style={{ background: "linear-gradient(135deg,#0c1220 0%,#1e3a5f 100%)" }}
      >
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: T.accent }}
            >
              <Clock size={20} className="text-white" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">
              TimeTrack Pro
            </span>
          </div>
          <h1 className="text-5xl font-bold text-white leading-tight mb-6">
            Workforce
            <br />
            Management
            <br />
            <span style={{ color: T.accent }}>Simplified.</span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed max-w-md">
            The complete HR & time tracking platform. Daily logs, leave management,
            payroll, reports — everything in one place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["12", "Trackers Built-in"],
            ["100%", "Data Isolation"],
            ["8", "Report Types"],
            ["₹0", "To Start"],
          ].map(([v, l]) => (
            <div
              key={l}
              className="rounded-xl p-4"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div className="text-2xl font-bold" style={{ color: T.accent }}>
                {v}
              </div>
              <div className="text-slate-400 text-sm">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: T.accent }}
            >
              <Clock size={16} className="text-white" />
            </div>
            <span className="text-white font-bold text-lg">TimeTrack Pro</span>
          </div>

          <div
            className="rounded-2xl p-8"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2 className="text-white text-2xl font-bold mb-1">Welcome back</h2>
            <p className="text-slate-400 text-sm mb-8">Sign in to your workspace</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-slate-400 text-xs font-medium mb-1.5 block uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@company.com"
                  required
                  className="w-full px-4 py-3 rounded-xl text-white text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }}
                />
              </div>
              <div>
                <label className="text-slate-400 text-xs font-medium mb-1.5 block uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 rounded-xl text-white text-sm outline-none"
                    style={{
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-3 text-slate-400"
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </div>
              {error && (
                <div className="text-red-400 text-xs bg-red-900/20 px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all"
                style={{ background: loading ? "#374151" : T.accent }}
              >
                {loading ? "Signing in…" : "Sign In →"}
              </button>
            </form>

            <div className="mt-6">
              <p className="text-slate-500 text-xs text-center mb-3 uppercase tracking-wide">
                Quick Demo Access
              </p>
              <div className="space-y-2">
                {DEMO_ACCOUNTS.map((d) => (
                  <button
                    key={d.email}
                    onClick={() => {
                      setEmail(d.email)
                      setPassword(d.pass)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-all"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <span className="font-semibold" style={{ color: d.color }}>
                      {d.label}
                    </span>
                    <span className="text-slate-500 font-mono">{d.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
