'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Edit, Trash2, Wallet, TrendingDown, AlertTriangle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import BudgetAnalytics from './budget-analytics'

interface Budget {
  id: string
  name: string
  category: string
  amount: number
  period: string
  status: string
  createdAt: string
  updatedAt: string
  spent?: number
  remaining?: number
  percentage?: number
  expenses?: Expense[]
}

interface Expense {
  id: string
  description: string
  amount: number
  budgetId: string
  date: string
  budget?: Budget
}

interface BudgetFormData {
  name: string
  category: string
  amount: string
  period: string
}

interface ExpenseFormData {
  description: string
  amount: string
  budgetId: string
  date: string
}

interface BudgetManagerProps {
  onBudgetUpdate: () => void
}

export default function BudgetManager({ onBudgetUpdate }: BudgetManagerProps) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false)
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [budgetFormData, setBudgetFormData] = useState<BudgetFormData>({
    name: '',
    category: '',
    amount: '',
    period: 'monthly'
  })
  const [expenseFormData, setExpenseFormData] = useState<ExpenseFormData>({
    description: '',
    amount: '',
    budgetId: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchBudgets()
    fetchExpenses()
  }, [])

  const fetchBudgets = async () => {
    try {
      const response = await fetch('/api/budgets')
      if (!response.ok) {
        throw new Error('Failed to fetch budgets')
      }
      const data = await response.json()
      setBudgets(data)
    } catch (err) {
      setError('Failed to load budgets')
      console.error('Budget fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchExpenses = async () => {
    try {
      const response = await fetch('/api/expenses')
      if (!response.ok) {
        throw new Error('Failed to fetch expenses')
      }
      const data = await response.json()
      setExpenses(data)
    } catch (err) {
      setError('Failed to load expenses')
      console.error('Expense fetch error:', err)
    }
  }

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const url = editingBudget ? `/api/budgets/${editingBudget.id}` : '/api/budgets'
      const method = editingBudget ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(budgetFormData),
      })

      if (!response.ok) {
        throw new Error('Failed to save budget')
      }

      await fetchBudgets()
      onBudgetUpdate()
      setIsBudgetDialogOpen(false)
      resetBudgetForm()
    } catch (err) {
      setError('Failed to save budget')
      console.error('Budget save error:', err)
    }
  }

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expenseFormData),
      })

      if (!response.ok) {
        throw new Error('Failed to add expense')
      }

      await fetchBudgets()
      await fetchExpenses()
      onBudgetUpdate()
      setIsExpenseDialogOpen(false)
      resetExpenseForm()
    } catch (err) {
      setError('Failed to add expense')
      console.error('Expense save error:', err)
    }
  }

  const handleBudgetEdit = (budget: Budget) => {
    setEditingBudget(budget)
    setBudgetFormData({
      name: budget.name,
      category: budget.category,
      amount: budget.amount.toString(),
      period: budget.period
    })
    setIsBudgetDialogOpen(true)
  }

  const handleBudgetDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this budget?')) {
      return
    }

    try {
      const response = await fetch(`/api/budgets/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete budget')
      }

      await fetchBudgets()
      onBudgetUpdate()
    } catch (err) {
      setError('Failed to delete budget')
      console.error('Budget delete error:', err)
    }
  }

  const handleExpenseDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) {
      return
    }

    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete expense')
      }

      await fetchBudgets()
      await fetchExpenses()
      onBudgetUpdate()
    } catch (err) {
      setError('Failed to delete expense')
      console.error('Expense delete error:', err)
    }
  }

  const resetBudgetForm = () => {
    setEditingBudget(null)
    setBudgetFormData({
      name: '',
      category: '',
      amount: '',
      period: 'monthly'
    })
  }

  const resetExpenseForm = () => {
    setExpenseFormData({
      description: '',
      amount: '',
      budgetId: '',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const getBudgetStatus = (percentage: number) => {
    if (percentage >= 100) return { variant: 'destructive' as const, label: 'Over Budget' }
    if (percentage >= 80) return { variant: 'warning' as const, label: 'Near Limit' }
    return { variant: 'default' as const, label: 'On Track' }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-20" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Budget Management</h2>
          <p className="text-muted-foreground">Track your spending and manage budgets</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={resetExpenseForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Expense</DialogTitle>
                <DialogDescription>
                  Record a new expense against your budget
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleExpenseSubmit}>
                <div className="grid gap-4 py-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Description
                    </Label>
                    <Input
                      id="description"
                      value={expenseFormData.description}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, description: e.target.value })}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">
                      Amount
                    </Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={expenseFormData.amount}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="budgetId" className="text-right">
                      Budget
                    </Label>
                    <Select
                      value={expenseFormData.budgetId}
                      onValueChange={(value) => setExpenseFormData({ ...expenseFormData, budgetId: value })}
                      required
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select budget" />
                      </SelectTrigger>
                      <SelectContent>
                        {budgets.map((budget) => (
                          <SelectItem key={budget.id} value={budget.id}>
                            {budget.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">
                      Date
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      value={expenseFormData.date}
                      onChange={(e) => setExpenseFormData({ ...expenseFormData, date: e.target.value })}
                      className="col-span-3"
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Add Expense</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isBudgetDialogOpen} onOpenChange={setIsBudgetDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetBudgetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Budget
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingBudget ? 'Edit Budget' : 'Add New Budget'}
                </DialogTitle>
                <DialogDescription>
                  {editingBudget ? 'Update your budget information' : 'Create a new budget to track your spending'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleBudgetSubmit}>
                <div className="grid gap-4 py-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={budgetFormData.name}
                      onChange={(e) => setBudgetFormData({ ...budgetFormData, name: e.target.value })}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">
                      Category
                    </Label>
                    <Select
                      value={budgetFormData.category}
                      onValueChange={(value) => setBudgetFormData({ ...budgetFormData, category: value })}
                      required
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="housing">Housing</SelectItem>
                        <SelectItem value="food">Food & Dining</SelectItem>
                        <SelectItem value="transportation">Transportation</SelectItem>
                        <SelectItem value="utilities">Utilities</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="entertainment">Entertainment</SelectItem>
                        <SelectItem value="shopping">Shopping</SelectItem>
                        <SelectItem value="personal">Personal Care</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="savings">Savings</SelectItem>
                        <SelectItem value="debt">Debt Payments</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">
                      Amount
                    </Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={budgetFormData.amount}
                      onChange={(e) => setBudgetFormData({ ...budgetFormData, amount: e.target.value })}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="period" className="text-right">
                      Period
                    </Label>
                    <Select
                      value={budgetFormData.period}
                      onValueChange={(value) => setBudgetFormData({ ...budgetFormData, period: value })}
                      required
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">
                    {editingBudget ? 'Update Budget' : 'Add Budget'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {budgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No budgets yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Start tracking your spending by creating your first budget.
            </p>
            <Button onClick={() => setIsBudgetDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Budget
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="budgets" className="space-y-6">
          <TabsList>
            <TabsTrigger value="budgets">Budgets</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="budgets">
            <div className="space-y-6">
              {/* Budget Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${budgets.reduce((sum, budget) => sum + budget.amount, 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {budgets.length} budgets
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                    <TrendingDown className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${budgets.reduce((sum, budget) => sum + (budget.spent || 0), 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      This period
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Remaining</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${budgets.reduce((sum, budget) => sum + (budget.remaining || 0), 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Available to spend
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Budget Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {budgets.map((budget) => {
                  const status = getBudgetStatus(budget.percentage || 0)
                  return (
                    <Card key={budget.id}>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{budget.name}</CardTitle>
                        <Badge variant={status.variant}>
                          {status.label}
                        </Badge>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                              {budget.category}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {budget.period}
                            </span>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Progress</span>
                              <span className="text-sm text-muted-foreground">
                                {budget.percentage?.toFixed(1)}%
                              </span>
                            </div>
                            <Progress value={budget.percentage} className="h-2" />
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <span>${budget.spent?.toFixed(2)} spent</span>
                              <span>${budget.amount.toFixed(2)} budgeted</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className={budget.remaining && budget.remaining < 0 ? 'text-red-600' : ''}>
                              Remaining: ${budget.remaining?.toFixed(2)}
                            </span>
                            {budget.remaining && budget.remaining < 0 && (
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            )}
                          </div>

                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleBudgetEdit(budget)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleBudgetDelete(budget.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="expenses">
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
                <CardDescription>
                  Your recent spending across all budgets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No expenses recorded yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      expenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell className="font-medium">{expense.description}</TableCell>
                          <TableCell>{expense.budget?.name || 'Unknown'}</TableCell>
                          <TableCell>${expense.amount.toFixed(2)}</TableCell>
                          <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleExpenseDelete(expense.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <BudgetAnalytics budgets={budgets} expenses={expenses} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}