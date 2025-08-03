"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { storage, type EventData, type Task, type Expense } from "@/lib/storage"
import { Plus, Edit, Trash2, Calendar, DollarSign, CheckSquare } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { EventManager } from "./event-manager"
import { Textarea } from "@/components/ui/textarea"

export function CustomEventManager() {
  const [events, setEvents] = useState<EventData[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventData | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const allEvents = storage.getEvents()
    const allTasks = storage.getTasks()
    const allExpenses = storage.getExpenses()

    setEvents(allEvents.filter((event) => event.type === "custom"))
    setTasks(allTasks)
    setExpenses(allExpenses)
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const eventName = formData.get("name") as string
    if (!eventName.trim()) {
      toast({
        title: "Validation Error",
        description: "Event name is required.",
        variant: "destructive",
      })
      return
    }

    const eventData: EventData = {
      id: editingEvent?.id || Date.now().toString(),
      name: eventName.trim(),
      type: "custom",
      customName: eventName.trim(),
      date: formData.get("date") as string,
      budget: Number.parseFloat(formData.get("budget") as string) || 0,
      notes: (formData.get("notes") as string)?.trim() || "",
    }

    const allEvents = storage.getEvents()
    let updatedEvents

    if (editingEvent) {
      updatedEvents = allEvents.map((event) => (event.id === editingEvent.id ? eventData : event))
    } else {
      updatedEvents = [...allEvents, eventData]
    }

    storage.saveEvents(updatedEvents)
    setEvents(updatedEvents.filter((event) => event.type === "custom"))
    setShowDialog(false)
    setEditingEvent(null)

    toast({
      title: editingEvent ? "Event updated" : "Custom event added",
      description: `${eventData.name} has been ${editingEvent ? "updated" : "added"} successfully.`,
    })
  }

  const deleteEvent = (eventId: string) => {
    const allEvents = storage.getEvents()
    const updatedEvents = allEvents.filter((event) => event.id !== eventId)
    storage.saveEvents(updatedEvents)
    setEvents(updatedEvents.filter((event) => event.type === "custom"))

    // Also clean up related tasks and expenses
    const allTasks = storage.getTasks()
    const allExpenses = storage.getExpenses()

    const updatedTasks = allTasks.filter((task) => task.event !== "custom" || task.id !== eventId)
    const updatedExpenses = allExpenses.filter((expense) => expense.event !== "custom" || expense.id !== eventId)

    storage.saveTasks(updatedTasks)
    storage.saveExpenses(updatedExpenses)

    toast({
      title: "Event deleted",
      description: "Custom event and all related data have been deleted successfully.",
    })
  }

  const getEventStats = (eventId: string) => {
    const eventTasks = tasks.filter((task) => task.event === "custom" && task.id === eventId)
    const eventExpenses = expenses.filter((expense) => expense.event === "custom" && expense.id === eventId)
    const completedTasks = eventTasks.filter((task) => task.completed).length
    const totalSpent = eventExpenses.reduce((sum, expense) => sum + expense.amount, 0)

    return {
      totalTasks: eventTasks.length,
      completedTasks,
      totalSpent,
      expenses: eventExpenses,
    }
  }

  if (selectedEvent) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => setSelectedEvent(null)}>
            ← Back to Custom Events
          </Button>
          <h2 className="text-xl font-semibold">{selectedEvent.name}</h2>
        </div>
        <EventManager eventType="custom" eventName={selectedEvent.name} customEventId={selectedEvent.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">Custom Events</h2>
          <p className="text-muted-foreground">Create and manage your custom wedding events</p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingEvent(null)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Custom Event
            </Button>
          </DialogTrigger>
          <DialogContent className="dialog-content">
            <DialogHeader className="dialog-header">
              <DialogTitle>{editingEvent ? "Edit Custom Event" : "Add Custom Event"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 p-1">
              <div className="form-group">
                <Label htmlFor="name">Event Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingEvent?.name}
                  placeholder="e.g., Engagement, Sangeet, Reception"
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <Label htmlFor="date">Event Date</Label>
                <Input id="date" name="date" type="date" defaultValue={editingEvent?.date} className="form-input" />
              </div>
              <div className="form-group">
                <Label htmlFor="budget">Budget (PKR)</Label>
                <Input
                  id="budget"
                  name="budget"
                  type="number"
                  step="1000"
                  min="0"
                  defaultValue={editingEvent?.budget || 0}
                  placeholder="Enter budget amount"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingEvent?.notes}
                  placeholder="Additional details about this event (venue, theme, special requirements, etc.)"
                  className="form-input"
                  rows={4}
                />
              </div>
              <Button type="submit" className="w-full btn-primary">
                {editingEvent ? "Update Event" : "Create Event"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {events.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const stats = getEventStats(event.id)
            const progress = event.budget > 0 ? (stats.totalSpent / event.budget) * 100 : 0

            return (
              <Card
                key={event.id}
                className="enhanced-card event-custom hover:shadow-md transition-shadow cursor-pointer"
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{event.name}</span>
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                  </CardTitle>
                  {event.date && (
                    <p className="text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString()}</p>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Budget Progress</span>
                      <span>
                        PKR {stats.totalSpent.toLocaleString()}/PKR {event.budget.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="progress-custom h-3 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-muted-foreground">{progress.toFixed(1)}% of budget used</div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <CheckSquare className="h-4 w-4" />
                      <span className="text-sm">Tasks</span>
                    </div>
                    <Badge variant="outline">
                      {stats.completedTasks}/{stats.totalTasks}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-sm">Expenses</span>
                    </div>
                    <Badge variant="outline">{stats.expenses.length} items</Badge>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button size="sm" className="flex-1 btn-primary" onClick={() => setSelectedEvent(event)}>
                      Manage
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="btn-secondary bg-transparent"
                      onClick={() => {
                        setEditingEvent(event)
                        setShowDialog(true)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => deleteEvent(event.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="enhanced-card">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-gradient-to-br from-purple-100 to-pink-100 p-6 mb-6">
              <Calendar className="h-12 w-12 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">No Custom Events</h3>
            <p className="text-muted-foreground text-center mb-8 max-w-md leading-relaxed">
              Create custom events like <span className="font-semibold text-purple-600">Engagement</span>,
              <span className="font-semibold text-pink-600"> Sangeet</span>, or
              <span className="font-semibold text-amber-600"> Reception</span> to organize your wedding planning.
            </p>
            <Button onClick={() => setShowDialog(true)} size="lg" className="btn-primary">
              <Plus className="h-5 w-5 mr-2" />
              Add Your First Custom Event
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
