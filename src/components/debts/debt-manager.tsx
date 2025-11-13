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
import { Plus, Edit, Trash2, CreditCard, TrendingUp } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import DebtStrategy from './debt-strategy'
import PaymentScheduler from './payment-scheduler'

interface Debt {
  id: string
  name: string
  type: string
  initialAmount: number
  currentBalance: number
  interestRate: number
  minimumPayment: number
  dueDate: string | null
  status: string
  createdAt: string
  updatedAt: string
}

interface DebtFormData {
  name: string
  type: string
  initialAmount: string
  currentBalance: string
  interestRate: string
  minimumPayment: string
  dueDate: string
}

interface DebtManagerProps {
  onDebtUpdate: () => void
}

export default function DebtManager({ onDebtUpdate }: DebtManagerProps) {
  const [debts, setDebts] = useState<Debt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null)
  const [formData, setFormData] = useState<DebtFormData>({
    name: '',
    type: '',
    initialAmount: '',
    currentBalance: '',
    interestRate: '',
    minimumPayment: '',
    dueDate: ''
  })
  const [currentStrategy, setCurrentStrategy] = useState('snowball')

  useEffect(() => {
    fetchDebts()
    fetchUserSettings()
  }, [])

  const fetchDebts = async () => {
    try {
      const response = await fetch('/api/debts')
      if (!response.ok) {
        throw new Error('Failed to fetch debts')
      }
      const data = await response.json()
      setDebts(data)
    } catch (err) {
      setError('Failed to load debts')
      console.error('Debt fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserSettings = async () => {
    try {
      const response = await fetch('/api/user/settings')
      if (!response.ok) {
        throw new Error('Failed to fetch user settings')
      }
      const data = await response.json()
      if (data.debtStrategy) {
        setCurrentStrategy(data.debtStrategy)
      }
    } catch (err) {
      console.error('User settings fetch error:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const url = editingDebt ? `/api/debts/${editingDebt.id}` : '/api/debts'
      const method = editingDebt ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to save debt')
      }

      await fetchDebts()
      onDebtUpdate()
      setIsDialogOpen(false)
      resetForm()
    } catch (err) {
      setError('Failed to save debt')
      console.error('Debt save error:', err)
    }
  }

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt)
    setFormData({
      name: debt.name,
      type: debt.type,
      initialAmount: debt.initialAmount.toString(),
      currentBalance: debt.currentBalance.toString(),
      interestRate: debt.interestRate.toString(),
      minimumPayment: debt.minimumPayment.toString(),
      dueDate: debt.dueDate ? new Date(debt.dueDate).toISOString().split('T')[0] : ''
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this debt?')) {
      return
    }

    try {
      const response = await fetch(`/api/debts/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete debt')
      }

      await fetchDebts()
      onDebtUpdate()
    } catch (err) {
      setError('Failed to delete debt')
      console.error('Debt delete error:', err)
    }
  }

  const resetForm = () => {
    setEditingDebt(null)
    setFormData({
      name: '',
      type: '',
      initialAmount: '',
      currentBalance: '',
      interestRate: '',
      minimumPayment: '',
      dueDate: ''
    })
  }

  const handleStrategySelect = async (strategy: string) => {
    try {
      const response = await fetch('/api/user/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ debtStrategy: strategy }),
      })

      if (!response.ok) {
        throw new Error('Failed to update strategy')
      }

      setCurrentStrategy(strategy)
    } catch (err) {
      setError('Failed to update debt strategy')
      console.error('Strategy update error:', err)
    }
  }

  const getPayoffProgress = (debt: Debt) => {
    return ((debt.initialAmount - debt.currentBalance) / debt.initialAmount) * 100
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      paid: 'secondary',
      settled: 'outline'
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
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
          <h2 className="text-2xl font-bold">Debt Management</h2>
          <p className="text-muted-foreground">Track and manage your debts</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Debt
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingDebt ? 'Edit Debt' : 'Add New Debt'}
              </DialogTitle>
              <DialogDescription>
                {editingDebt ? 'Update your debt information' : 'Add a new debt to track'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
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
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">
                    Type
                  </Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                    required
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="student_loan">Student Loan</SelectItem>
                      <SelectItem value="personal_loan">Personal Loan</SelectItem>
                      <SelectItem value="auto_loan">Auto Loan</SelectItem>
                      <SelectItem value="mortgage">Mortgage</SelectItem>
                      <SelectItem value="medical">Medical Debt</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="initialAmount" className="text-right">
                    Initial Amount
                  </Label>
                  <Input
                    id="initialAmount"
                    type="number"
                    step="0.01"
                    value={formData.initialAmount}
                    onChange={(e) => setFormData({ ...formData, initialAmount: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="currentBalance" className="text-right">
                    Current Balance
                  </Label>
                  <Input
                    id="currentBalance"
                    type="number"
                    step="0.01"
                    value={formData.currentBalance}
                    onChange={(e) => setFormData({ ...formData, currentBalance: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="interestRate" className="text-right">
                    Interest Rate (%)
                  </Label>
                  <Input
                    id="interestRate"
                    type="number"
                    step="0.01"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="minimumPayment" className="text-right">
                    Minimum Payment
                  </Label>
                  <Input
                    id="minimumPayment"
                    type="number"
                    step="0.01"
                    value={formData.minimumPayment}
                    onChange={(e) => setFormData({ ...formData, minimumPayment: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="dueDate" className="text-right">
                    Due Date
                  </Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  {editingDebt ? 'Update Debt' : 'Add Debt'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="debts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="debts">Your Debts</TabsTrigger>
          <TabsTrigger value="strategy">Payoff Strategy</TabsTrigger>
          <TabsTrigger value="scheduler">Payment Scheduler</TabsTrigger>
        </TabsList>

        <TabsContent value="debts">
          {debts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-6">
                <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No debts yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start tracking your debt freedom journey by adding your first debt.
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Debt
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Debt Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Debt</CardTitle>
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {debts.length} debts
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Monthly Payment</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${debts.reduce((sum, debt) => sum + debt.minimumPayment, 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Minimum required
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Average Interest</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length).toFixed(2)}%
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Weighted average
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Debt Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Your Debts</CardTitle>
                  <CardDescription>
                    Overview of all your tracked debts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Interest Rate</TableHead>
                        <TableHead>Min Payment</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {debts.map((debt) => (
                        <TableRow key={debt.id}>
                          <TableCell className="font-medium">{debt.name}</TableCell>
                          <TableCell>{debt.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</TableCell>
                          <TableCell>${debt.currentBalance.toFixed(2)}</TableCell>
                          <TableCell>{debt.interestRate}%</TableCell>
                          <TableCell>${debt.minimumPayment.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Progress value={getPayoffProgress(debt)} className="h-2" />
                              <span className="text-xs text-muted-foreground">
                                {getPayoffProgress(debt).toFixed(1)}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(debt.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(debt)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(debt.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="strategy">
          <DebtStrategy 
            debts={debts} 
            onStrategySelect={handleStrategySelect}
            currentStrategy={currentStrategy}
          />
        </TabsContent>

        <TabsContent value="scheduler">
          <PaymentScheduler />
        </TabsContent>
      </Tabs>
    </div>
  )
}