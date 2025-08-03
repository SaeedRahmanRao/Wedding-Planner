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
import { storage, type Task } from "@/lib/storage"
import { Plus, Edit, Trash2, Calendar, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "overdue">("all")
  const [eventFilter, setEventFilter] = useState<string>("all")
  const { toast } = useToast()

  useEffect(() => {
    setTasks(storage.getTasks())
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const taskData: Task = {
      id: editingTask?.id || Date.now().toString(),
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      completed: editingTask?.completed || false,
      dueDate: formData.get("dueDate") as string,
      event: formData.get("event") as any,
      createdAt: editingTask?.createdAt || new Date().toISOString(),
    }

    let updatedTasks
    if (editingTask) {
      updatedTasks = tasks.map((task) => (task.id === editingTask.id ? taskData : task))
    } else {
      updatedTasks = [...tasks, taskData]
    }

    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks)
    setShowDialog(false)
    setEditingTask(null)

    toast({
      title: editingTask ? "Task updated" : "Task added",
      description: `${taskData.title} has been ${editingTask ? "updated" : "added"} successfully.`,
    })
  }

  const toggleComplete = (taskId: string) => {
    const updatedTasks = tasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks)
  }

  const deleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId)
    storage.saveTasks(updatedTasks)
    setTasks(updatedTasks)

    toast({
      title: "Task deleted",
      description: "Task has been deleted successfully.",
    })
  }

  const getFilteredTasks = () => {
    let filtered = tasks

    // Filter by completion status
    if (filter === "pending") {
      filtered = filtered.filter((task) => !task.completed)
    } else if (filter === "completed") {
      filtered = filtered.filter((task) => task.completed)
    } else if (filter === "overdue") {
      filtered = filtered.filter((task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date())
    }

    // Filter by event
    if (eventFilter !== "all") {
      filtered = filtered.filter((task) => task.event === eventFilter)
    }

    return filtered.sort((a, b) => {
      // Sort by due date, then by creation date
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      }
      if (a.dueDate && !b.dueDate) return -1
      if (!a.dueDate && b.dueDate) return 1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }

  const filteredTasks = getFilteredTasks()
  const completedTasks = tasks.filter((task) => task.completed).length
  const pendingTasks = tasks.filter((task) => !task.completed).length
  const overdueTasks = tasks.filter(
    (task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date(),
  ).length

  const getTaskIcon = (task: Task) => {
    if (task.completed) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (task.dueDate && new Date(task.dueDate) < new Date()) return <AlertTriangle className="h-4 w-4 text-red-500" />
    return <Clock className="h-4 w-4 text-yellow-500" />
  }

  const getTaskStatus = (task: Task) => {
    if (task.completed) return "completed"
    if (task.dueDate && new Date(task.dueDate) < new Date()) return "overdue"
    return "pending"
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Task Management</h1>
          <p className="text-muted-foreground">Track and manage all your wedding planning tasks</p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingTask(null)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="dialog-content">
            <DialogHeader className="dialog-header">
              <DialogTitle>{editingTask ? "Edit Task" : "Add New Task"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 p-1">
              <div className="form-group">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" defaultValue={editingTask?.title} required className="form-input" />
              </div>
              <div className="form-group">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={editingTask?.description}
                  className="form-input"
                  rows={3}
                />
              </div>
              <div className="form-group">
                <Label htmlFor="event">Event</Label>
                <Select name="event" defaultValue={editingTask?.event || "general"}>
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select event" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="mehndi">Mehndi</SelectItem>
                    <SelectItem value="barat">Barat</SelectItem>
                    <SelectItem value="walima">Walima</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="form-group">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  defaultValue={editingTask?.dueDate}
                  className="form-input"
                />
              </div>
              <Button type="submit" className="w-full btn-primary">
                {editingTask ? "Update Task" : "Add Task"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tasks.length}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingTasks}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueTasks}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="enhanced-card">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="status-filter">Status</Label>
              <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                <SelectTrigger className="form-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="event-filter">Event</Label>
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger className="form-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="mehndi">Mehndi</SelectItem>
                  <SelectItem value="barat">Barat</SelectItem>
                  <SelectItem value="walima">Walima</SelectItem>
                  <SelectItem value="custom">Custom Events</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <Card className="enhanced-card">
        <CardHeader>
          <CardTitle>Tasks ({filteredTasks.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <div key={task.id} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50">
                  <Checkbox checked={task.completed} onCheckedChange={() => toggleComplete(task.id)} />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      {getTaskIcon(task)}
                      <p className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </p>
                      <Badge variant="outline" className="text-xs capitalize">
                        {task.event}
                      </Badge>
                      <Badge
                        variant={
                          getTaskStatus(task) === "completed"
                            ? "default"
                            : getTaskStatus(task) === "overdue"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {getTaskStatus(task)}
                      </Badge>
                    </div>
                    {task.description && <p className="text-sm text-muted-foreground mt-1">{task.description}</p>}
                    {task.dueDate && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingTask(task)
                        setShowDialog(true)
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
              <p className="text-muted-foreground text-center py-8">No tasks found matching your filters</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
