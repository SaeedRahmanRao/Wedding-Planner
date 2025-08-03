"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { storage, type EventData } from "@/lib/storage"
import { Edit, DollarSign, Plus, Minus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

interface BudgetManagerProps {
  onBudgetUpdate?: () => void
}

export function BudgetManager({ onBudgetUpdate }: BudgetManagerProps) {
  const [events, setEvents] = useState<EventData[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventData | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const allEvents = storage.getEvents()
    // Include all events, including custom ones
    setEvents(allEvents)
  }, [])

  const handleBudgetUpdate = (eventId: string, newBudget: number) => {
    const updatedEvents = events.map((event) => (event.id === eventId ? { ...event, budget: newBudget } : event))
    storage.saveEvents(updatedEvents)
    setEvents(updatedEvents)
    onBudgetUpdate?.()

    toast({
      title: "Budget updated",
      description: "Event budget has been updated successfully.",
    })
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    if (!editingEvent) return

    const updatedEvent = {
      ...editingEvent,
      budget: Number.parseFloat(formData.get("budget") as string),
      date: formData.get("date") as string,
      notes: formData.get("notes") as string,
    }

    const updatedEvents = events.map((event) => (event.id === editingEvent.id ? updatedEvent : event))

    storage.saveEvents(updatedEvents)
    setEvents(updatedEvents)
    setShowDialog(false)
    setEditingEvent(null)
    onBudgetUpdate?.()

    toast({
      title: "Event updated",
      description: `${updatedEvent.name} has been updated successfully.`,
    })
  }

  const quickAdjustBudget = (eventId: string, adjustment: number) => {
    const event = events.find((e) => e.id === eventId)
    if (event) {
      const newBudget = Math.max(0, event.budget + adjustment)
      handleBudgetUpdate(eventId, newBudget)
    }
  }

  return (
    <Card className="enhanced-card">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <DollarSign className="h-5 w-5" />
          <span>Budget Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h3 className="font-medium">{event.name}</h3>
                <p className="text-sm text-muted-foreground">Budget: PKR {event.budget.toLocaleString()}</p>
                {event.date && (
                  <p className="text-xs text-muted-foreground">Date: {new Date(event.date).toLocaleDateString()}</p>
                )}
                {event.type === "custom" && (
                  <Badge variant="secondary" className="text-xs mt-1">
                    Custom Event
                  </Badge>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => quickAdjustBudget(event.id, -10000)}>
                  <Minus className="h-4 w-4" />
                </Button>

                <Button size="sm" variant="outline" onClick={() => quickAdjustBudget(event.id, 10000)}>
                  <Plus className="h-4 w-4" />
                </Button>

                <Dialog open={showDialog && editingEvent?.id === event.id} onOpenChange={setShowDialog}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingEvent(event)
                        setShowDialog(true)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="dialog-content">
                    <DialogHeader className="dialog-header">
                      <DialogTitle>Edit {event.name} Details</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-6 p-1">
                      <div className="form-group">
                        <Label htmlFor="budget">Budget (PKR)</Label>
                        <Input
                          id="budget"
                          name="budget"
                          type="number"
                          step="1000"
                          defaultValue={event.budget}
                          required
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <Label htmlFor="date">Event Date</Label>
                        <Input id="date" name="date" type="date" defaultValue={event.date} className="form-input" />
                      </div>
                      <div className="form-group">
                        <Label htmlFor="notes">Notes</Label>
                        <Input
                          id="notes"
                          name="notes"
                          defaultValue={event.notes}
                          placeholder="Additional notes about this event"
                          className="form-input"
                        />
                      </div>
                      <Button type="submit" className="w-full btn-primary">
                        Update Event
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
