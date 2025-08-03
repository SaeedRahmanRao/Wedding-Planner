"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { storage, type Expense } from "@/lib/storage"
import { Plus, Edit, Trash2, DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [eventFilter, setEventFilter] = useState<string>("all")
  const { toast } = useToast()

  useEffect(() => {
    setExpenses(storage.getExpenses())
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const expenseData: Expense = {
      id: editingExpense?.id || Date.now().toString(),
      title: formData.get("title") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      estimatedAmount: Number.parseFloat(formData.get("estimatedAmount") as string) || undefined,
      category: formData.get("category") as string,
      event: formData.get("event") as any,
      date: formData.get("date") as string,
      notes: formData.get("notes") as string,
    }

    let updatedExpenses
    if (editingExpense) {
      updatedExpenses = expenses.map((expense) => (expense.id === editingExpense.id ? expenseData : expense))
    } else {
      updatedExpenses = [...expenses, expenseData]
    }

    storage.saveExpenses(updatedExpenses)
    setExpenses(updatedExpenses)
    setShowDialog(false)
    setEditingExpense(null)

    toast({
      title: editingExpense ? "Expense updated" : "Expense added",
      description: `${expenseData.title} has been ${editingExpense ? "updated" : "added"} successfully.`,
    })
  }

  const deleteExpense = (expenseId: string) => {
    const updatedExpenses = expenses.filter((expense) => expense.id !== expenseId)
    storage.saveExpenses(updatedExpenses)
    setExpenses(updatedExpenses)

    toast({
      title: "Expense deleted",
      description: "Expense has been deleted successfully.",
    })
  }

  const getFilteredExpenses = () => {
    let filtered = expenses

    if (categoryFilter !== "all") {
      filtered = filtered.filter((expense) => expense.category === categoryFilter)
    }

    if (eventFilter !== "all") {
      filtered = filtered.filter((expense) => expense.event === eventFilter)
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const filteredExpenses = getFilteredExpenses()
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const totalEstimated = expenses.reduce((sum, expense) => sum + (expense.estimatedAmount || expense.amount), 0)
  const variance = totalSpent - totalEstimated

  // Category breakdown
  const categoryBreakdown = expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  // Event breakdown
  const eventBreakdown = expenses.reduce(
    (acc, expense) => {
      acc[expense.event] = (acc[expense.event] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expense Tracking</h1>
          <p className="text-muted-foreground">Track and manage all your wedding expenses</p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingExpense(null)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="dialog-content">
            <DialogHeader className="dialog-header">
              <DialogTitle>{editingExpense ? "Edit Expense" : "Add New Expense"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 p-1">
              <div className="form-group">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" defaultValue={editingExpense?.title} required className="form-input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <Label htmlFor="estimatedAmount">Estimated Amount</Label>
                  <Input
                    id="estimatedAmount"
                    name="estimatedAmount"
                    type="number"
                    step="0.01"
                    defaultValue={editingExpense?.estimatedAmount}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <Label htmlFor="amount">Actual Amount</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    defaultValue={editingExpense?.amount}
                    required
                    className="form-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <Label htmlFor="category">Category</Label>
                <Select name="category" defaultValue={editingExpense?.category}>
                  <SelectTrigger className="form-input">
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
              <div className="form-group">
                <Label htmlFor="event">Event</Label>
                <Select name="event" defaultValue={editingExpense?.event || "general"}>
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
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  defaultValue={editingExpense?.date}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingExpense?.notes}
                  className="form-input"
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full btn-primary">
                {editingExpense ? "Update Expense" : "Add Expense"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalSpent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across {expenses.length} expenses</p>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estimated</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalEstimated.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Original budget estimate</p>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Variance</CardTitle>
            {variance >= 0 ? (
              <TrendingUp className="h-4 w-4 text-red-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${variance >= 0 ? "text-red-600" : "text-green-600"}`}>
              {variance >= 0 ? "+" : ""}PKR {variance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{variance >= 0 ? "Over budget" : "Under budget"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="enhanced-card">
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(categoryBreakdown)
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => (
                  <div key={category} className="flex justify-between items-center">
                    <span className="capitalize">{category}</span>
                    <span className="font-medium">PKR {amount.toLocaleString()}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader>
            <CardTitle>Event Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(eventBreakdown)
                .sort(([, a], [, b]) => b - a)
                .map(([event, amount]) => (
                  <div key={event} className="flex justify-between items-center">
                    <span className="capitalize">{event}</span>
                    <span className="font-medium">PKR {amount.toLocaleString()}</span>
                  </div>
                ))}
            </div>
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
              <Label htmlFor="category-filter">Category</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="form-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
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

      {/* Expenses List */}
      <Card className="enhanced-card">
        <CardHeader>
          <CardTitle>Expenses ({filteredExpenses.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium">{expense.title}</p>
                      <Badge variant="outline" className="text-xs capitalize">
                        {expense.category}
                      </Badge>
                      <Badge variant="secondary" className="text-xs capitalize">
                        {expense.event}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{new Date(expense.date).toLocaleDateString()}</p>
                    {expense.notes && <p className="text-xs text-muted-foreground mt-1">{expense.notes}</p>}
                  </div>
                  <div className="text-right mr-4">
                    <p className="font-bold text-lg">PKR {expense.amount.toLocaleString()}</p>
                    {expense.estimatedAmount && expense.estimatedAmount !== expense.amount && (
                      <p className="text-sm text-muted-foreground">
                        Est: PKR {expense.estimatedAmount.toLocaleString()}
                      </p>
                    )}
                    {expense.estimatedAmount && expense.estimatedAmount !== expense.amount && (
                      <p
                        className={`text-xs ${expense.amount > expense.estimatedAmount ? "text-red-500" : "text-green-500"}`}
                      >
                        {expense.amount > expense.estimatedAmount ? "+" : ""}PKR
                        {(expense.amount - expense.estimatedAmount).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingExpense(expense)
                        setShowDialog(true)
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
              <p className="text-muted-foreground text-center py-8">No expenses found matching your filters</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
