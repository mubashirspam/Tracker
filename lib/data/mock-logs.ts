import type { TimeLog } from "@/lib/types"
import { STAFF_LIST } from "@/lib/constants/staff"
import { daysAgo } from "@/lib/utils"

const TASKS = [
  "Quarterly review analysis",
  "Client meeting & follow-up",
  "System maintenance",
  "Budget planning",
  "Team coordination",
  "Data migration",
  "Report preparation",
  "Training session",
]

const STATUSES = [
  "Present", "Present", "Present", "Present",
  "WFH", "WFH", "Present", "Half-Day",
] as const

const PROJECTS = [
  "Project Alpha", "Project Beta", "Internal", "Admin", "Project Gamma",
]

export function generateInitialLogs(): TimeLog[] {
  const staffSlice = STAFF_LIST.slice(0, 5)

  return Array.from({ length: 22 }, (_, i) => {
    const dayOffset = i % 20
    const s = staffSlice[i % 5]
    const timeIn = `0${7 + Math.floor(Math.random() * 2)}:${Math.random() > 0.5 ? "00" : "30"}`
    const timeOut = `1${6 + Math.floor(Math.random() * 3)}:${Math.random() > 0.5 ? "00" : "30"}`
    const hrs = (parseInt(timeOut) - parseInt(timeIn)) - 0.5

    return {
      id: i + 1,
      staffId: s.id,
      staffName: s.name,
      dept: s.dept,
      date: daysAgo(dayOffset),
      timeIn,
      timeOut,
      breakMin: 30,
      totalHours: Math.max(6.5, Math.min(9.5, hrs + Math.random())),
      task: TASKS[i % 8],
      status: STATUSES[i % 8],
      notes: i % 4 === 0 ? "Completed all tasks on schedule" : "",
      project: PROJECTS[i % 5],
    }
  })
}
