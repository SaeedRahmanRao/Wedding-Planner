export interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  dueDate?: string
  event: "mehndi" | "barat" | "walima" | "custom" | "general"
  customEventId?: string // Add this for custom events
  createdAt: string
}

export interface Expense {
  id: string
  title: string
  amount: number
  estimatedAmount?: number
  category: string
  event: "mehndi" | "barat" | "walima" | "custom" | "general"
  customEventId?: string // Add this for custom events
  date: string
  notes?: string
}

export interface ShoppingItem {
  id: string
  title: string
  quantity: number
  estimatedPrice: number
  actualPrice?: number
  status: "pending" | "purchased"
  event: "mehndi" | "barat" | "walima" | "custom" | "general"
  notes?: string
  createdAt: string
}

export interface EventData {
  id: string
  name: string
  type: "mehndi" | "barat" | "walima" | "custom"
  customName?: string // Add this for custom events
  date?: string
  budget: number
  notes?: string
}

// Storage utilities
export const storage = {
  getTasks: (): Task[] => {
    if (typeof window === "undefined") return []
    const tasks = localStorage.getItem("wedding-tasks")
    return tasks ? JSON.parse(tasks) : []
  },

  saveTasks: (tasks: Task[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("wedding-tasks", JSON.stringify(tasks))
  },

  getExpenses: (): Expense[] => {
    if (typeof window === "undefined") return []
    const expenses = localStorage.getItem("wedding-expenses")
    return expenses ? JSON.parse(expenses) : []
  },

  saveExpenses: (expenses: Expense[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("wedding-expenses", JSON.stringify(expenses))
  },

  getShoppingItems: (): ShoppingItem[] => {
    if (typeof window === "undefined") return []
    const items = localStorage.getItem("wedding-shopping")
    return items ? JSON.parse(items) : []
  },

  saveShoppingItems: (items: ShoppingItem[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("wedding-shopping", JSON.stringify(items))
  },

  getEvents: (): EventData[] => {
    if (typeof window === "undefined") return []
    const events = localStorage.getItem("wedding-events")
    return events
      ? JSON.parse(events)
      : [
          { id: "1", name: "Mehndi", type: "mehndi", budget: 0 },
          { id: "2", name: "Barat", type: "barat", budget: 0 },
          { id: "3", name: "Walima", type: "walima", budget: 0 },
        ]
  },

  saveEvents: (events: EventData[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("wedding-events", JSON.stringify(events))
  },
}
