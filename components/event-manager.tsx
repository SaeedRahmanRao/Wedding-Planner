"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { storage, type Task, type Expense } from "@/lib/storage"
import { Plus, Edit, Trash2, Calendar, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface EventManagerProps {
  eventType: "mehndi" | "barat" | "walima" | "custom"
  eventName: string
  customEventId?: string // Add this for custom events
}

export function EventManager({ eventType, eventName, customEventId }: EventManagerProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showTaskDialog, setShowTaskDialog] = useState(false)
  const [showExpenseDialog, setShowExpenseDialog] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const allTasks = storage.getTasks()
    const allExpenses = storage.getExpenses()

    if (eventType === "custom" && customEventId) {
      // For custom events, filter by both type and custom event ID
      setTasks(allTasks.filter((task) => task.event === eventType && task.customEventId === customEventId))
      setExpenses(
        allExpenses.filter((expense) => expense.event === eventType && expense.customEventId === customEventId),
      )
    } else {
      // For standard events, filter by type only
      setTasks(allTasks.filter((task) => task.event === eventType))
      setExpenses(allExpenses.filter((expense) => expense.event === eventType))
    }
  }, [eventType, customEventId])

  const handleTaskSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const taskData = {
      id: editingTask?.id || Date.now().toString(),
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      completed: editingTask?.completed || false,
      dueDate: formData.get("dueDate") as string,
      event: eventType,
      customEventId: customEventId, // Add this for custom events
      createdAt: editingTask?.createdAt || new Date().toISOString(),
    }

    const allTasks = storage.getTasks()
    let updatedTasks

    if (editingTask) {
      updatedTasks = allTasks.map((task) => (task.id === editingTask.id ? taskData : task))
    } else {
      updatedTasks = [...allTasks, taskData]
    }

    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks.filter((task) => task.event === eventType && task.customEventId === customEventId))
    setShowTaskDialog(false)
    setEditingTask(null)

    toast({
      title: editingTask ? "Task updated" : "Task added",
      description: `${taskData.title} has been ${editingTask ? "updated" : "added"} successfully.`,
    })
  }

  const handleExpenseSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const expenseData = {
      id: editingExpense?.id || Date.now().toString(),
      title: formData.get("title") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      estimatedAmount: Number.parseFloat(formData.get("estimatedAmount") as string) || undefined,
      category: formData.get("category") as string,
      event: eventType,
      customEventId: customEventId, // Add this for custom events
      date: formData.get("date") as string,
      notes: formData.get("notes") as string,
    }

    const allExpenses = storage.getExpenses()
    let updatedExpenses

    if (editingExpense) {
      updatedExpenses = allExpenses.map((expense) => (expense.id === editingExpense.id ? expenseData : expense))
    } else {
      updatedExpenses = [...allExpenses, expenseData]
    }

    storage.saveExpenses(updatedExpenses)
    setExpenses(
      updatedExpenses.filter((expense) => expense.event === eventType && expense.customEventId === customEventId),
    )
    setShowExpenseDialog(false)
    setEditingExpense(null)

    toast({
      title: editingExpense ? "Expense updated" : "Expense added",
      description: `${expenseData.title} has been ${editingExpense ? "updated" : "added"} successfully.`,
    })
  }

  const toggleTaskComplete = (taskId: string) => {
    const allTasks = storage.getTasks()
    const updatedTasks = allTasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks.filter((task) => task.event === eventType && task.customEventId === customEventId))
  }

  const deleteTask = (taskId: string) => {
    const allTasks = storage.getTasks()
    const updatedTasks = allTasks.filter((task) => task.id !== taskId)
    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks.filter((task) => task.event === eventType && task.customEventId === customEventId))

    toast({
      title: "Task deleted",
      description: "Task has been deleted successfully.",
    })
  }

  const deleteExpense = (expenseId: string) => {
    const allExpenses = storage.getExpenses()
    const updatedExpenses = allExpenses.filter((expense) => expense.id !== expenseId)
    storage.saveExpenses(updatedExpenses)
    setExpenses(
      updatedExpenses.filter((expense) => expense.event === eventType && expense.customEventId === customEventId),
    )

    toast({
      title: "Expense deleted",
      description: "Expense has been deleted successfully.",
    })
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const totalEstimated = expenses.reduce((sum, expense) => sum + (expense.estimatedAmount || expense.amount), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">{eventName}</h2>
          <p className="text-muted-foreground">Manage tasks and expenses for {eventName.toLowerCase()}</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingTask(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTask ? "Edit Task" : "Add New Task"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleTaskSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" defaultValue={editingTask?.title} required />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" defaultValue={editingTask?.description} />
                </div>
                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input id="dueDate" name="dueDate" type="date" defaultValue={editingTask?.dueDate} />
                </div>
                <Button type="submit" className="w-full">
                  {editingTask ? "Update Task" : "Add Task"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => setEditingExpense(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingExpense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleExpenseSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" defaultValue={editingExpense?.title} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="estimatedAmount">Estimated Amount</Label>
                    <Input
                      id="estimatedAmount"
                      name="estimatedAmount"
                      type="number"
                      step="0.01"
                      defaultValue={editingExpense?.estimatedAmount}
                    />
                  </div>
                  <div>
                    <Label htmlFor="amount">Actual Amount</Label>
                    <Input
                      id="amount"
                      name="amount"
                      type="number"
                      step="0.01"
                      defaultValue={editingExpense?.amount}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" defaultValue={editingExpense?.category}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="venue">Venue</SelectItem>
                      <SelectItem value="catering">Catering</SelectItem>
                      <SelectItem value="decoration">Decoration</SelectItem>
                      <SelectItem value="photography">Photography</SelectItem>
                      <SelectItem value="music">Music</SelectItem>
                      <SelectItem value="clothing">Clothing</SelectItem>
                      <SelectItem value="jewelry">Jewelry</SelectItem>
                      <SelectItem value="transportation">Transportation</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" name="date" type="date" defaultValue={editingExpense?.date} required />
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" defaultValue={editingExpense?.notes} />
                </div>
                <Button type="submit" className="w-full">
                  {editingExpense ? "Update Expense" : "Add Expense"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tasks Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>
                Tasks ({tasks.filter((t) => t.completed).length}/{tasks.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <div key={task.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <Checkbox checked={task.completed} onCheckedChange={() => toggleTaskComplete(task.id)} />
                    <div className="flex-1">
                      <p className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </p>
                      {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingTask(task)
                          setShowTaskDialog(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteTask(task.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No tasks added yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Expenses Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Expenses</span>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-lg font-bold">PKR {totalExpenses.toLocaleString()}</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expenses.length > 0 ? (
                expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{expense.title}</p>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="text-xs">
                          {expense.category}
                        </Badge>
                        <span>{new Date(expense.date).toLocaleDateString()}</span>
                      </div>
                      {expense.notes && <p className="text-xs text-muted-foreground mt-1">{expense.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-bold">PKR {expense.amount.toLocaleString()}</p>
                      {expense.estimatedAmount && expense.estimatedAmount !== expense.amount && (
                        <p className="text-xs text-muted-foreground">
                          Est: PKR {expense.estimatedAmount.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-1 ml-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingExpense(expense)
                          setShowExpenseDialog(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteExpense(expense.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No expenses added yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
