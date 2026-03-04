import type { Staff } from "@/lib/types"

export const STAFF_LIST: Staff[] = [
  {
    id: 1, name: "Alice Johnson", email: "alice@acme.com", password: "staff123",
    role: "staff", dept: "Operations", position: "Senior Analyst", rate: 450,
    avatar: "AJ", leaveBalance: { annual: 18, sick: 10, unpaid: 5 }, color: "#3b82f6",
  },
  {
    id: 2, name: "Bob Smith", email: "bob@acme.com", password: "staff123",
    role: "staff", dept: "Finance", position: "Finance Officer", rate: 520,
    avatar: "BS", leaveBalance: { annual: 15, sick: 10, unpaid: 5 }, color: "#10b981",
  },
  {
    id: 3, name: "Carol White", email: "carol@acme.com", password: "staff123",
    role: "staff", dept: "HR", position: "HR Manager", rate: 580,
    avatar: "CW", leaveBalance: { annual: 20, sick: 10, unpaid: 5 }, color: "#f59e0b",
  },
  {
    id: 4, name: "David Lee", email: "david@acme.com", password: "staff123",
    role: "staff", dept: "IT", position: "Tech Lead", rate: 650,
    avatar: "DL", leaveBalance: { annual: 12, sick: 10, unpaid: 5 }, color: "#8b5cf6",
  },
  {
    id: 5, name: "Eva Martinez", email: "eva@acme.com", password: "staff123",
    role: "staff", dept: "Marketing", position: "Marketing Manager", rate: 490,
    avatar: "EM", leaveBalance: { annual: 16, sick: 10, unpaid: 5 }, color: "#14b8a6",
  },
  {
    id: 6, name: "Manager Sam", email: "manager@acme.com", password: "manager123",
    role: "manager", dept: "Management", position: "Operations Manager", rate: 700,
    avatar: "MS", leaveBalance: { annual: 20, sick: 10, unpaid: 5 }, color: "#f97316",
  },
  {
    id: 7, name: "CEO Admin", email: "admin@acme.com", password: "admin123",
    role: "admin", dept: "Executive", position: "CEO", rate: 1000,
    avatar: "CA", leaveBalance: { annual: 25, sick: 10, unpaid: 5 }, color: "#ef4444",
  },
]
