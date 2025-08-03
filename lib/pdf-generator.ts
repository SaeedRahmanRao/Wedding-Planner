import jsPDF from "jspdf"
import "jspdf-autotable"

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

export interface ReportData {
  summary: {
    totalBudget: number
    totalSpent: number
    budgetProgress: number
    remainingBudget: number
  }
  events: Array<{
    name: string
    budget: number
    spent: number
    remaining: number
    progress: number
  }>
  categories: Array<{
    name: string
    value: number
  }>
  tasks: {
    total: number
    completed: number
    pending: number
    overdue: number
  }
  shopping: {
    total: number
    purchased: number
    pending: number
    totalEstimated: number
    totalActual: number
  }
  alerts: Array<{
    event: string
    progress: number
    overspend: number
  }>
  generatedAt: string
}

export const generatePDFReport = (data: ReportData) => {
  const doc = new jsPDF()

  // Title
  doc.setFontSize(20)
  doc.setTextColor(40, 40, 40)
  doc.text("Wedding Planning Report", 20, 30)

  // Generated date
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Generated on: ${new Date(data.generatedAt).toLocaleDateString()}`, 20, 40)

  let yPosition = 60

  // Summary Section
  doc.setFontSize(16)
  doc.setTextColor(40, 40, 40)
  doc.text("Budget Summary", 20, yPosition)
  yPosition += 10

  const summaryData = [
    ["Total Budget", `PKR ${data.summary.totalBudget.toLocaleString()}`],
    ["Total Spent", `PKR ${data.summary.totalSpent.toLocaleString()}`],
    ["Remaining Budget", `PKR ${data.summary.remainingBudget.toLocaleString()}`],
    ["Budget Progress", `${data.summary.budgetProgress.toFixed(1)}%`],
  ]

  doc.autoTable({
    startY: yPosition,
    head: [["Metric", "Value"]],
    body: summaryData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 20, right: 20 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 20

  // Events Section
  doc.setFontSize(16)
  doc.text("Event-wise Budget Analysis", 20, yPosition)
  yPosition += 10

  const eventData = data.events.map((event) => [
    event.name,
    `PKR ${event.budget.toLocaleString()}`,
    `PKR ${event.spent.toLocaleString()}`,
    `PKR ${event.remaining.toLocaleString()}`,
    `${event.progress.toFixed(1)}%`,
  ])

  doc.autoTable({
    startY: yPosition,
    head: [["Event", "Budget", "Spent", "Remaining", "Progress"]],
    body: eventData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 20, right: 20 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 20

  // Check if we need a new page
  if (yPosition > 250) {
    doc.addPage()
    yPosition = 30
  }

  // Category Breakdown
  doc.setFontSize(16)
  doc.text("Category-wise Spending", 20, yPosition)
  yPosition += 10

  const categoryData = data.categories.map((category) => [category.name, `PKR ${category.value.toLocaleString()}`])

  doc.autoTable({
    startY: yPosition,
    head: [["Category", "Amount"]],
    body: categoryData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 20, right: 20 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 20

  // Task Progress
  doc.setFontSize(16)
  doc.text("Task Progress", 20, yPosition)
  yPosition += 10

  const taskData = [
    ["Total Tasks", data.tasks.total.toString()],
    ["Completed", data.tasks.completed.toString()],
    ["Pending", data.tasks.pending.toString()],
    ["Overdue", data.tasks.overdue.toString()],
    ["Completion Rate", `${data.tasks.total > 0 ? Math.round((data.tasks.completed / data.tasks.total) * 100) : 0}%`],
  ]

  doc.autoTable({
    startY: yPosition,
    head: [["Metric", "Value"]],
    body: taskData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 20, right: 20 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 20

  // Shopping Progress
  doc.setFontSize(16)
  doc.text("Shopping Progress", 20, yPosition)
  yPosition += 10

  const shoppingData = [
    ["Total Items", data.shopping.total.toString()],
    ["Purchased", data.shopping.purchased.toString()],
    ["Pending", data.shopping.pending.toString()],
    ["Estimated Cost", `PKR ${data.shopping.totalEstimated.toLocaleString()}`],
    ["Actual Cost", `PKR ${data.shopping.totalActual.toLocaleString()}`],
    [
      "Purchase Rate",
      `${data.shopping.total > 0 ? Math.round((data.shopping.purchased / data.shopping.total) * 100) : 0}%`,
    ],
  ]

  doc.autoTable({
    startY: yPosition,
    head: [["Metric", "Value"]],
    body: shoppingData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 20, right: 20 },
  })

  // Budget Alerts (if any)
  if (data.alerts.length > 0) {
    yPosition = (doc as any).lastAutoTable.finalY + 20

    // Check if we need a new page
    if (yPosition > 220) {
      doc.addPage()
      yPosition = 30
    }

    doc.setFontSize(16)
    doc.setTextColor(220, 53, 69) // Red color for alerts
    doc.text("Budget Alerts", 20, yPosition)
    yPosition += 10

    const alertData = data.alerts.map((alert) => [
      alert.event,
      `${alert.progress.toFixed(1)}%`,
      alert.overspend > 0 ? `PKR ${alert.overspend.toLocaleString()} over` : "Within budget",
    ])

    doc.autoTable({
      startY: yPosition,
      head: [["Event", "Budget Usage", "Status"]],
      body: alertData,
      theme: "grid",
      headStyles: { fillColor: [220, 53, 69] },
      margin: { left: 20, right: 20 },
    })
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10)
    doc.text("Wedding Planning Report", 20, doc.internal.pageSize.height - 10)
  }

  // Save the PDF
  const fileName = `wedding-report-${new Date().toISOString().split("T")[0]}.pdf`
  doc.save(fileName)
}
