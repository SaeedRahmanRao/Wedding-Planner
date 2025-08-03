"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { storage, type Task, type Expense, type ShoppingItem, type EventData } from "@/lib/storage"
import { DollarSign, CheckCircle, Clock, ShoppingCart, Calendar, TrendingUp, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { BudgetManager } from "@/components/budget-manager"

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([])
  const [events, setEvents] = useState<EventData[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    setTasks(storage.getTasks())
    setExpenses(storage.getExpenses())
    setShoppingItems(storage.getShoppingItems())
    setEvents(storage.getEvents())
  }, [refreshKey])

  const totalBudget = events.reduce((sum, event) => sum + event.budget, 0)
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const completedTasks = tasks.filter((task) => task.completed).length
  const pendingTasks = tasks.filter((task) => !task.completed).length
  const overdueTasks = tasks.filter(
    (task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date(),
  ).length

  const budgetProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0

  const recentTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => new Date(a.dueDate || "").getTime() - new Date(b.dueDate || "").getTime())
    .slice(0, 5)

  const handleBudgetUpdate = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Wedding Dashboard</h1>
        <p className="text-muted-foreground">Overview of your wedding planning progress</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalBudget.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Allocated across all events</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalSpent.toLocaleString()}</div>
            <div className="mt-2">
              <Progress value={budgetProgress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">{budgetProgress.toFixed(1)}% of budget used</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedTasks}/{tasks.length}
            </div>
            <p className="text-xs text-muted-foreground">{pendingTasks} pending tasks</p>
            {overdueTasks > 0 && (
              <Badge variant="destructive" className="mt-2">
                {overdueTasks} overdue
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shopping Items</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shoppingItems.filter((item) => item.status === "purchased").length}/{shoppingItems.length}
            </div>
            <p className="text-xs text-muted-foreground">Items purchased</p>
          </CardContent>
        </Card>
      </div>

      <BudgetManager onBudgetUpdate={handleBudgetUpdate} />

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Events</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {events.map((event) => {
              const eventExpenses = expenses.filter((e) => e.event === event.type)
              const eventSpent = eventExpenses.reduce((sum, e) => sum + e.amount, 0)
              const progress = event.budget > 0 ? (eventSpent / event.budget) * 100 : 0

              return (
                <div key={event.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium capitalize">{event.name}</span>
                    <span className="text-sm text-muted-foreground">
                      PKR {eventSpent.toLocaleString()}/PKR {event.budget.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )
            })}
            <Link href="/events">
              <Button className="w-full mt-4">Manage Events</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Upcoming Tasks</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTasks.length > 0 ? (
                recentTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {task.event} • {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                      </p>
                    </div>
                    {task.dueDate && new Date(task.dueDate) < new Date() && (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No pending tasks</p>
              )}
            </div>
            <Link href="/tasks">
              <Button className="w-full mt-4">View All Tasks</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {budgetProgress > 80 && (
                <div className="flex items-center space-x-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">Budget usage is high!</span>
                </div>
              )}
              <div className="text-sm text-muted-foreground">
                Remaining budget: PKR {(totalBudget - totalSpent).toLocaleString()}
              </div>
              <Link href="/reports">
                <Button variant="outline" className="w-full bg-transparent">
                  View Detailed Reports
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
