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
import { storage, type ShoppingItem } from "@/lib/storage"
import { Plus, Edit, Trash2, ShoppingCart, Package, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [eventFilter, setEventFilter] = useState<string>("all")
  const { toast } = useToast()

  useEffect(() => {
    setItems(storage.getShoppingItems())
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const itemData: ShoppingItem = {
      id: editingItem?.id || Date.now().toString(),
      title: formData.get("title") as string,
      quantity: Number.parseInt(formData.get("quantity") as string),
      estimatedPrice: Number.parseFloat(formData.get("estimatedPrice") as string),
      actualPrice: Number.parseFloat(formData.get("actualPrice") as string) || undefined,
      status: formData.get("status") as "pending" | "purchased",
      event: formData.get("event") as any,
      notes: formData.get("notes") as string,
      createdAt: editingItem?.createdAt || new Date().toISOString(),
    }

    let updatedItems
    if (editingItem) {
      updatedItems = items.map((item) => (item.id === editingItem.id ? itemData : item))
    } else {
      updatedItems = [...items, itemData]
    }

    storage.saveShoppingItems(updatedItems)
    setItems(updatedItems)
    setShowDialog(false)
    setEditingItem(null)

    toast({
      title: editingItem ? "Item updated" : "Item added",
      description: `${itemData.title} has been ${editingItem ? "updated" : "added"} successfully.`,
    })
  }

  const toggleStatus = (itemId: string) => {
    const updatedItems = items.map((item) =>
      item.id === itemId
        ? { ...item, status: item.status === "pending" ? ("purchased" as const) : ("pending" as const) }
        : item,
    )
    storage.saveShoppingItems(updatedItems)
    setItems(updatedItems)
  }

  const deleteItem = (itemId: string) => {
    const updatedItems = items.filter((item) => item.id !== itemId)
    storage.saveShoppingItems(updatedItems)
    setItems(updatedItems)

    toast({
      title: "Item deleted",
      description: "Shopping item has been deleted successfully.",
    })
  }

  const getFilteredItems = () => {
    let filtered = items

    if (statusFilter !== "all") {
      filtered = filtered.filter((item) => item.status === statusFilter)
    }

    if (eventFilter !== "all") {
      filtered = filtered.filter((item) => item.event === eventFilter)
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  const filteredItems = getFilteredItems()
  const totalItems = items.length
  const purchasedItems = items.filter((item) => item.status === "purchased").length
  const pendingItems = items.filter((item) => item.status === "pending").length

  const totalEstimated = items.reduce((sum, item) => sum + item.estimatedPrice * item.quantity, 0)
  const totalActual = items
    .filter((item) => item.actualPrice)
    .reduce((sum, item) => sum + item.actualPrice! * item.quantity, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shopping List</h1>
          <p className="text-muted-foreground">Manage your wedding shopping items and track purchases</p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingItem(null)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="dialog-content">
            <DialogHeader className="dialog-header">
              <DialogTitle>{editingItem ? "Edit Item" : "Add Shopping Item"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 p-1">
              <div className="form-group">
                <Label htmlFor="title">Item Name</Label>
                <Input id="title" name="title" defaultValue={editingItem?.title} required className="form-input" />
              </div>
              <div className="form-group">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  defaultValue={editingItem?.quantity || 1}
                  required
                  className="form-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <Label htmlFor="estimatedPrice">Estimated Price (per item)</Label>
                  <Input
                    id="estimatedPrice"
                    name="estimatedPrice"
                    type="number"
                    step="0.01"
                    defaultValue={editingItem?.estimatedPrice}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <Label htmlFor="actualPrice">Actual Price (per item)</Label>
                  <Input
                    id="actualPrice"
                    name="actualPrice"
                    type="number"
                    step="0.01"
                    defaultValue={editingItem?.actualPrice}
                    className="form-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={editingItem?.status || "pending"}>
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="purchased">Purchased</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="form-group">
                <Label htmlFor="event">Event</Label>
                <Select name="event" defaultValue={editingItem?.event || "general"}>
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
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={editingItem?.notes}
                  placeholder="Vendor details, specifications, etc."
                  className="form-input"
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full btn-primary">
                {editingItem ? "Update Item" : "Add Item"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Purchased</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{purchasedItems}</div>
            <p className="text-xs text-muted-foreground">
              {totalItems > 0 ? Math.round((purchasedItems / totalItems) * 100) : 0}% complete
            </p>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Package className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingItems}</div>
          </CardContent>
        </Card>

        <Card className="enhanced-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">PKR {totalEstimated.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Estimated total</p>
            {totalActual > 0 && (
              <p className="text-xs text-muted-foreground">Actual: PKR {totalActual.toLocaleString()}</p>
            )}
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="form-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Items</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="purchased">Purchased</SelectItem>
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

      {/* Shopping Items List */}
      <Card className="enhanced-card">
        <CardHeader>
          <CardTitle>Shopping Items ({filteredItems.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium">{item.title}</p>
                      <Badge
                        variant={item.status === "purchased" ? "default" : "secondary"}
                        className="text-xs capitalize"
                      >
                        {item.status}
                      </Badge>
                      <Badge variant="outline" className="text-xs capitalize">
                        {item.event}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Quantity: {item.quantity} • Est: PKR {item.estimatedPrice.toLocaleString()} each
                    </p>
                    {item.actualPrice && (
                      <p className="text-sm text-muted-foreground">
                        Actual: PKR {item.actualPrice.toLocaleString()} each
                      </p>
                    )}
                    {item.notes && <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>}
                  </div>
                  <div className="text-right mr-4">
                    <p className="font-bold">PKR {(item.estimatedPrice * item.quantity).toLocaleString()}</p>
                    {item.actualPrice && (
                      <p className="text-sm font-medium">PKR {(item.actualPrice * item.quantity).toLocaleString()}</p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button size="sm" variant="ghost" onClick={() => toggleStatus(item.id)}>
                      {item.status === "pending" ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Package className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingItem(item)
                        setShowDialog(true)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">No shopping items found matching your filters</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
