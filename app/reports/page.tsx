"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { storage, type Task, type Expense, type ShoppingItem, type EventData } from "@/lib/storage"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { Download, TrendingUp, AlertTriangle, CheckCircle, DollarSign } from "lucide-react"
import { generatePDFReport } from "@/lib/pdf-generator"

const COLORS = ["#7c3aed", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#f97316"]

export default function ReportsPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([])
  const [events, setEvents] = useState<EventData[]>([])

  useEffect(() => {
    setTasks(storage.getTasks())
    setExpenses(storage.getExpenses())
    setShoppingItems(storage.getShoppingItems())
    setEvents(storage.getEvents())
  }, [])

  // Budget Analysis
  const totalBudget = events.reduce((sum, event) => sum + event.budget, 0)
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const budgetProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0

  // Event-wise spending
  const eventSpending = events.map((event) => {
    const eventExpenses = expenses.filter((expense) => expense.event === event.type)
    const spent = eventExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    return {
      name: event.name,
      budget: event.budget,
      spent,
      remaining: event.budget - spent,
      progress: event.budget > 0 ? (spent / event.budget) * 100 : 0,
    }
  })

  // Category-wise spending
  const categorySpending = expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  const categoryData = Object.entries(categorySpending).map(([category, amount]) => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: amount,
  }))

  // Task completion analysis
  const taskStats = {
    total: tasks.length,
    completed: tasks.filter((task) => task.completed).length,
    pending: tasks.filter((task) => !task.completed).length,
    overdue: tasks.filter((task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date()).length,
  }

  // Shopping analysis
  const shoppingStats = {
    total: shoppingItems.length,
    purchased: shoppingItems.filter((item) => item.status === "purchased").length,
    pending: shoppingItems.filter((item) => item.status === "pending").length,
    totalEstimated: shoppingItems.reduce((sum, item) => sum + item.estimatedPrice * item.quantity, 0),
    totalActual: shoppingItems
      .filter((item) => item.actualPrice)
      .reduce((sum, item) => sum + item.actualPrice! * item.quantity, 0),
  }

  // Budget alerts
  const budgetAlerts = eventSpending
    .filter((event) => event.progress > 80)
    .map((event) => ({
      event: event.name,
      progress: event.progress,
      overspend: event.spent - event.budget,
    }))

  // Monthly spending trend (last 6 months)
  const getMonthlySpending = () => {
    const months = []
    const now = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date)
        return expenseDate.getMonth() === date.getMonth() && expenseDate.getFullYear() === date.getFullYear()
      })

      months.push({
        month: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
        amount: monthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      })
    }

    return months
  }

  const monthlySpending = getMonthlySpending()

  const handleExportReport = () => {
    const reportData = {
      summary: {
        totalBudget,
        totalSpent,
        budgetProgress,
        remainingBudget: totalBudget - totalSpent,
      },
      events: eventSpending,
      categories: categoryData,
      tasks: taskStats,
      shopping: shoppingStats,
      alerts: budgetAlerts,
      generatedAt: new Date().toISOString(),
    }

    generatePDFReport(reportData)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Feasibility Reports</h1>
          <p className="text-muted-foreground">Comprehensive analysis of your wedding planning progress and budget</p>
        </div>
        <Button onClick={handleExportReport} className="btn-primary">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Budget Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalBudget.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalSpent.toLocaleString()}</div>
            <Progress value={budgetProgress} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">{budgetProgress.toFixed(1)}% of budget used</p>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {(totalBudget - totalSpent).toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Status</CardTitle>
            {budgetProgress > 100 ? (
              <AlertTriangle className="h-4 w-4 text-red-500" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${budgetProgress > 100 ? "text-red-600" : "text-green-600"}`}>
              {budgetProgress > 100 ? "Over" : "On Track"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <Card className="enhanced-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span>Budget Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {budgetAlerts.map((alert, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-red-800">{alert.event}</p>
                    <p className="text-sm text-red-600">
                      {alert.progress.toFixed(1)}% of budget used
                      {alert.overspend > 0 && ` (PKR ${alert.overspend.toLocaleString()} over budget)`}
                    </p>
                  </div>
                  <Badge variant="destructive">High Usage</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="budget" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="budget">Budget Analysis</TabsTrigger>
          <TabsTrigger value="tasks">Task Progress</TabsTrigger>
          <TabsTrigger value="shopping">Shopping Status</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="budget" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Event-wise Budget vs Spending</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={eventSpending} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} />
                    <Tooltip
                      formatter={(value) => [`PKR ${Number(value).toLocaleString()}`, ""]}
                      labelStyle={{ color: "#1a1a1a" }}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="budget" fill="#7c3aed" name="Budget" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="spent" fill="#ec4899" name="Spent" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Category-wise Spending</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`PKR ${Number(value).toLocaleString()}`, "Amount"]}
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="enhanced-card">
            <CardHeader>
              <CardTitle>Event Budget Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {eventSpending.map((event, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{event.name}</span>
                      <span className="text-sm text-muted-foreground">
                        PKR {event.spent.toLocaleString()} / PKR {event.budget.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={event.progress} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{event.progress.toFixed(1)}% used</span>
                      <span>PKR {event.remaining.toLocaleString()} remaining</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Task Completion Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Tasks</span>
                    <Badge variant="outline">{taskStats.total}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Completed</span>
                    <Badge variant="default">{taskStats.completed}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pending</span>
                    <Badge variant="secondary">{taskStats.pending}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Overdue</span>
                    <Badge variant="destructive">{taskStats.overdue}</Badge>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Completion Rate</span>
                      <span>
                        {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
                      </span>
                    </div>
                    <Progress
                      value={taskStats.total > 0 ? (taskStats.completed / taskStats.total) * 100 : 0}
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Task Distribution by Event</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {["mehndi", "barat", "walima", "custom", "general"].map((event) => {
                    const eventTasks = tasks.filter((task) => task.event === event)
                    const completedEventTasks = eventTasks.filter((task) => task.completed).length

                    return (
                      <div key={event} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="capitalize">{event}</span>
                          <span className="text-sm text-muted-foreground">
                            {completedEventTasks}/{eventTasks.length}
                          </span>
                        </div>
                        <Progress
                          value={eventTasks.length > 0 ? (completedEventTasks / eventTasks.length) * 100 : 0}
                          className="h-2"
                        />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="shopping" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Shopping Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Items</span>
                    <Badge variant="outline">{shoppingStats.total}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Purchased</span>
                    <Badge variant="default">{shoppingStats.purchased}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pending</span>
                    <Badge variant="secondary">{shoppingStats.pending}</Badge>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Purchase Rate</span>
                      <span>
                        {shoppingStats.total > 0
                          ? Math.round((shoppingStats.purchased / shoppingStats.total) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                    <Progress
                      value={shoppingStats.total > 0 ? (shoppingStats.purchased / shoppingStats.total) * 100 : 0}
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Shopping Budget Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Estimated Total</span>
                    <span className="font-medium">PKR {shoppingStats.totalEstimated.toLocaleString()}</span>
                  </div>
                  {shoppingStats.totalActual > 0 && (
                    <>
                      <div className="flex justify-between items-center">
                        <span>Actual Spent</span>
                        <span className="font-medium">PKR {shoppingStats.totalActual.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Variance</span>
                        <span
                          className={`font-medium ${shoppingStats.totalActual > shoppingStats.totalEstimated ? "text-red-600" : "text-green-600"}`}
                        >
                          {shoppingStats.totalActual > shoppingStats.totalEstimated ? "+" : ""}PKR
                          {(shoppingStats.totalActual - shoppingStats.totalEstimated).toLocaleString()}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card className="enhanced-card">
            <CardHeader>
              <CardTitle>Monthly Spending Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlySpending} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} />
                  <Tooltip
                    formatter={(value) => [`PKR ${Number(value).toLocaleString()}`, "Amount"]}
                    labelStyle={{ color: "#1a1a1a" }}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#7c3aed"
                    strokeWidth={3}
                    dot={{ fill: "#7c3aed", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#7c3aed", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Budget Status</p>
                      <p className="text-xs text-muted-foreground">
                        {budgetProgress <= 100
                          ? "On track with budget"
                          : `Over budget by PKR ${(totalSpent - totalBudget).toLocaleString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Task Progress</p>
                      <p className="text-xs text-muted-foreground">
                        {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}% of tasks
                        completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Shopping Progress</p>
                      <p className="text-xs text-muted-foreground">
                        {shoppingStats.total > 0
                          ? Math.round((shoppingStats.purchased / shoppingStats.total) * 100)
                          : 0}
                        % of items purchased
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="enhanced-card">
              <CardHeader>
                <CardTitle>Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {budgetProgress > 90 && (
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Budget Alert</p>
                        <p className="text-xs text-muted-foreground">
                          Consider reviewing remaining expenses to stay within budget
                        </p>
                      </div>
                    </div>
                  )}
                  {taskStats.overdue > 0 && (
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Overdue Tasks</p>
                        <p className="text-xs text-muted-foreground">
                          {taskStats.overdue} tasks are overdue and need immediate attention
                        </p>
                      </div>
                    </div>
                  )}
                  {shoppingStats.pending > 0 && (
                    <div className="flex items-start space-x-2">
                      <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Shopping Reminder</p>
                        <p className="text-xs text-muted-foreground">
                          {shoppingStats.pending} items still need to be purchased
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
