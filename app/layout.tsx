import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "TimeTrack Pro — Workforce Management",
  description: "Complete HR & time tracking platform. Daily logs, leave management, payroll, reports — everything in one place.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
