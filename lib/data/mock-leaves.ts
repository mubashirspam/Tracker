import type { LeaveRequest } from "@/lib/types"
import { daysAgo, fmt } from "@/lib/utils"

export function generateInitialLeaves(): LeaveRequest[] {
  const today = new Date()

  return [
    {
      id: 1, staffId: 1, staffName: "Alice Johnson", dept: "Operations",
      type: "Annual Leave", startDate: daysAgo(5), endDate: daysAgo(3), days: 3,
      reason: "Family vacation", approvedBy: "Manager Sam", status: "Approved",
    },
    {
      id: 2, staffId: 2, staffName: "Bob Smith", dept: "Finance",
      type: "Sick Leave", startDate: daysAgo(10), endDate: daysAgo(10), days: 1,
      reason: "Not feeling well", approvedBy: "Manager Sam", status: "Approved",
    },
    {
      id: 3, staffId: 3, staffName: "Carol White", dept: "HR",
      type: "Annual Leave",
      startDate: fmt(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5)),
      endDate: fmt(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)),
      days: 3, reason: "Personal matters", approvedBy: "", status: "Pending",
    },
    {
      id: 4, staffId: 4, staffName: "David Lee", dept: "IT",
      type: "Study Leave", startDate: daysAgo(2), endDate: daysAgo(1), days: 2,
      reason: "Professional cert", approvedBy: "Manager Sam", status: "Approved",
    },
    {
      id: 5, staffId: 5, staffName: "Eva Martinez", dept: "Marketing",
      type: "Emergency", startDate: daysAgo(14), endDate: daysAgo(13), days: 2,
      reason: "Family emergency", approvedBy: "Manager Sam", status: "Approved",
    },
    {
      id: 6, staffId: 1, staffName: "Alice Johnson", dept: "Operations",
      type: "Annual Leave",
      startDate: fmt(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10)),
      endDate: fmt(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 12)),
      days: 3, reason: "Trip abroad", approvedBy: "", status: "Pending",
    },
    {
      id: 7, staffId: 2, staffName: "Bob Smith", dept: "Finance",
      type: "Unpaid Leave", startDate: daysAgo(20), endDate: daysAgo(19), days: 2,
      reason: "Personal", approvedBy: "", status: "Rejected",
    },
  ]
}
