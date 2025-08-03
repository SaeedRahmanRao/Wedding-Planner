"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { storage, type EventData, type Task, type Expense } from "@/lib/storage"
import { EventManager } from "@/components/event-manager"
import { CustomEventManager } from "@/components/custom-event-manager"
import { Calendar, DollarSign, CheckSquare } from "lucide-react"

export default function EventsPage() {
  const [events, setEvents] = useState<EventData[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])

  useEffect(() => {
    setEvents(storage.getEvents())
    setTasks(storage.getTasks())
    setExpenses(storage.getExpenses())
  }, [])

  const getEventStats = (eventType: string) => {
    const eventTasks = tasks.filter((task) => task.event === eventType)
    const eventExpenses = expenses.filter((expense) => expense.event === eventType)
    const completedTasks = eventTasks.filter((task) => task.completed).length
    const totalSpent = eventExpenses.reduce((sum, expense) => sum + expense.amount, 0)

    return {
      totalTasks: eventTasks.length,
      completedTasks,
      totalSpent,
      expenses: eventExpenses,
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Event Management</h1>
        <p className="text-muted-foreground">Manage tasks, expenses, and details for each wedding event</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="mehndi">Mehndi</TabsTrigger>
          <TabsTrigger value="barat">Barat</TabsTrigger>
          <TabsTrigger value="walima">Walima</TabsTrigger>
          <TabsTrigger value="custom">Custom Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const stats = getEventStats(event.type)
              const progress = event.budget > 0 ? (stats.totalSpent / event.budget) * 100 : 0

              return (
                <Card key={event.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="capitalize">{event.name}</span>
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Budget Progress</span>
                        <span>
                          PKR {stats.totalSpent.toLocaleString()}/PKR {event.budget.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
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
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="mehndi">
          <EventManager eventType="mehndi" eventName="Mehndi" />
        </TabsContent>

        <TabsContent value="barat">
          <EventManager eventType="barat" eventName="Barat" />
        </TabsContent>

        <TabsContent value="walima">
          <EventManager eventType="walima" eventName="Walima" />
        </TabsContent>

        <TabsContent value="custom">
          <CustomEventManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}
