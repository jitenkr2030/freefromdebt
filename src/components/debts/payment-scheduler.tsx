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
import { Switch } from '@/components/ui/switch'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  Repeat,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Play,
  Pause
} from 'lucide-react'
import { format } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'

interface ScheduledPayment {
  id: string
  debtId: string
  debtName: string
  amount: number
  frequency: string
  startDate: string
  endDate?: string
  isActive: boolean
  nextPaymentDate: string
  totalPayments: number
  completedPayments: number
  autoPay: boolean
  createdAt: string
}

interface Debt {
  id: string
  name: string
  currentBalance: number
  minimumPayment: number
}

interface PaymentScheduleFormData {
  debtId: string
  amount: string
  frequency: string
  startDate: string
  endDate: string
  autoPay: boolean
}

export default function PaymentScheduler() {
  const [scheduledPayments, setScheduledPayments] = useState<ScheduledPayment[]>([])
  const [debts, setDebts] = useState<Debt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<ScheduledPayment | null>(null)
  const [formData, setFormData] = useState<PaymentScheduleFormData>({
    debtId: '',
    amount: '',
    frequency: 'monthly',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    autoPay: false
  })

  useEffect(() => {
    fetchScheduledPayments()
    fetchDebts()
  }, [])

  const fetchScheduledPayments = async () => {
    try {
      // For now, we'll simulate this data
      // In a real app, you'd fetch from /api/payments/scheduled
      setScheduledPayments([])
    } catch (err) {
      setError('Failed to load scheduled payments')
      console.error('Scheduled payments fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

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
      console.error('Debts fetch error:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      // For now, we'll simulate creating a scheduled payment
      // In a real app, you'd POST to /api/payments/scheduled
      const newPayment: ScheduledPayment = {
        id: Date.now().toString(),
        debtId: formData.debtId,
        debtName: debts.find(d => d.id === formData.debtId)?.name || 'Unknown Debt',
        amount: parseFloat(formData.amount),
        frequency: formData.frequency,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        isActive: true,
        nextPaymentDate: calculateNextPaymentDate(formData.startDate, formData.frequency),
        totalPayments: calculateTotalPayments(formData.startDate, formData.endDate, formData.frequency),
        completedPayments: 0,
        autoPay: formData.autoPay,
        createdAt: new Date().toISOString()
      }

      setScheduledPayments([...scheduledPayments, newPayment])
      setIsDialogOpen(false)
      resetForm()
    } catch (err) {
      setError('Failed to schedule payment')
      console.error('Payment schedule error:', err)
    }
  }

  const handleEdit = (payment: ScheduledPayment) => {
    setEditingPayment(payment)
    setFormData({
      debtId: payment.debtId,
      amount: payment.amount.toString(),
      frequency: payment.frequency,
      startDate: payment.startDate,
      endDate: payment.endDate || '',
      autoPay: payment.autoPay
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this scheduled payment?')) {
      return
    }

    try {
      setScheduledPayments(scheduledPayments.filter(p => p.id !== id))
    } catch (err) {
      setError('Failed to delete scheduled payment')
      console.error('Scheduled payment delete error:', err)
    }
  }

  const togglePaymentStatus = async (id: string, isActive: boolean) => {
    try {
      setScheduledPayments(scheduledPayments.map(p => 
        p.id === id ? { ...p, isActive } : p
      ))
    } catch (err) {
      setError('Failed to update payment status')
      console.error('Payment status update error:', err)
    }
  }

  const resetForm = () => {
    setEditingPayment(null)
    setFormData({
      debtId: '',
      amount: '',
      frequency: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      autoPay: false
    })
  }

  const calculateNextPaymentDate = (startDate: string, frequency: string): string => {
    const date = new Date(startDate)
    switch (frequency) {
      case 'weekly':
        date.setDate(date.getDate() + 7)
        break
      case 'biweekly':
        date.setDate(date.getDate() + 14)
        break
      case 'monthly':
        date.setMonth(date.getMonth() + 1)
        break
      case 'quarterly':
        date.setMonth(date.getMonth() + 3)
        break
      default:
        date.setMonth(date.getMonth() + 1)
    }
    return date.toISOString().split('T')[0]
  }

  const calculateTotalPayments = (startDate: string, endDate: string, frequency: string): number => {
    if (!endDate) return 0
    
    const start = new Date(startDate)
    const end = new Date(endDate)
    let total = 0
    
    switch (frequency) {
      case 'weekly':
        total = Math.floor((end.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000))
        break
      case 'biweekly':
        total = Math.floor((end.getTime() - start.getTime()) / (14 * 24 * 60 * 60 * 1000))
        break
      case 'monthly':
        total = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
        break
      case 'quarterly':
        total = Math.floor((end.getTime() - start.getTime()) / (3 * 30 * 24 * 60 * 60 * 1000))
        break
      default:
        total = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
    }
    
    return Math.max(0, total)
  }

  const getFrequencyLabel = (frequency: string) => {
    const labels = {
      weekly: 'Weekly',
      biweekly: 'Bi-weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly'
    }
    return labels[frequency as keyof typeof labels] || frequency
  }

  const getStatusBadge = (payment: ScheduledPayment) => {
    if (!payment.isActive) {
      return <Badge variant="secondary">Paused</Badge>
    }
    if (payment.completedPayments >= payment.totalPayments && payment.totalPayments > 0) {
      return <Badge variant="default">Completed</Badge>
    }
    return <Badge variant="default">Active</Badge>
  }

  const getProgressPercentage = (payment: ScheduledPayment) => {
    if (payment.totalPayments === 0) return 0
    return (payment.completedPayments / payment.totalPayments) * 100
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
          <h3 className="text-xl font-bold">Payment Scheduler</h3>
          <p className="text-muted-foreground">
            Automate your debt payments and stay on track
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Schedule Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingPayment ? 'Edit Scheduled Payment' : 'Schedule New Payment'}
              </DialogTitle>
              <DialogDescription>
                Set up automatic payments to stay on track with your debt payoff plan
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
                  <Label htmlFor="debtId" className="text-right">
                    Debt
                  </Label>
                  <Select
                    value={formData.debtId}
                    onValueChange={(value) => setFormData({ ...formData, debtId: value })}
                    required
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select debt" />
                    </SelectTrigger>
                    <SelectContent>
                      {debts.map((debt) => (
                        <SelectItem key={debt.id} value={debt.id}>
                          {debt.name} (${debt.minimumPayment.toFixed(2)} min)
                        </SelectItem>
                      ))}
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
                    placeholder="Enter payment amount"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="frequency" className="text-right">
                    Frequency
                  </Label>
                  <Select
                    value={formData.frequency}
                    onValueChange={(value) => setFormData({ ...formData, frequency: value })}
                    required
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="startDate" className="text-right">
                    Start Date
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="col-span-3 justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.startDate ? format(new Date(formData.startDate), "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={new Date(formData.startDate)}
                        onSelect={(date) => {
                          if (date) {
                            setFormData({ ...formData, startDate: date.toISOString().split('T')[0] })
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="endDate" className="text-right">
                    End Date (Optional)
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="col-span-3 justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.endDate ? format(new Date(formData.endDate), "PPP") : "No end date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.endDate ? new Date(formData.endDate) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            setFormData({ ...formData, endDate: date.toISOString().split('T')[0] })
                          } else {
                            setFormData({ ...formData, endDate: '' })
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="autoPay" className="text-right">
                    Auto Pay
                  </Label>
                  <div className="col-span-3 flex items-center space-x-2">
                    <Switch
                      id="autoPay"
                      checked={formData.autoPay}
                      onCheckedChange={(checked) => setFormData({ ...formData, autoPay: checked })}
                    />
                    <Label htmlFor="autoPay" className="text-sm">
                      Enable automatic payments
                    </Label>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  {editingPayment ? 'Update Schedule' : 'Schedule Payment'}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Schedules</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {scheduledPayments.filter(p => p.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Payment schedules
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Auto-Pay</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${scheduledPayments
                .filter(p => p.isActive && p.autoPay && p.frequency === 'monthly')
                .reduce((sum, p) => sum + p.amount, 0)
                .toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Automated monthly
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {scheduledPayments.filter(p => p.isActive).length > 0 
                ? format(new Date(Math.min(...scheduledPayments
                    .filter(p => p.isActive)
                    .map(p => new Date(p.nextPaymentDate).getTime()))), "MMM d")
                : 'None'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Upcoming payment
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Scheduled Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Payments</CardTitle>
          <CardDescription>
            Your automated payment schedule and upcoming payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {scheduledPayments.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Scheduled Payments</h3>
              <p className="text-muted-foreground text-center mb-4">
                Set up automated payments to stay on track with your debt payoff plan.
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Schedule Your First Payment
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Debt</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>Next Payment</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Auto Pay</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scheduledPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.debtName}</TableCell>
                    <TableCell>${payment.amount.toFixed(2)}</TableCell>
                    <TableCell>{getFrequencyLabel(payment.frequency)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {format(new Date(payment.nextPaymentDate), "MMM d, yyyy")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs">
                            {payment.completedPayments}/{payment.totalPayments}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {getProgressPercentage(payment).toFixed(0)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: `${getProgressPercentage(payment)}%` }}
                          ></div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(payment)}</TableCell>
                    <TableCell>
                      {payment.autoPay ? (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="h-3 w-3" />
                          <span className="text-xs">Enabled</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-gray-500">
                          <AlertCircle className="h-3 w-3" />
                          <span className="text-xs">Manual</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => togglePaymentStatus(payment.id, !payment.isActive)}
                        >
                          {payment.isActive ? (
                            <Pause className="h-3 w-3" />
                          ) : (
                            <Play className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(payment)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(payment.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Payments</CardTitle>
          <CardDescription>
            Your next 30 days of scheduled payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scheduledPayments
              .filter(p => p.isActive)
              .sort((a, b) => new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime())
              .slice(0, 5)
              .map((payment) => {
                const daysUntil = Math.ceil((new Date(payment.nextPaymentDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                const isSoon = daysUntil <= 7
                
                return (
                  <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${isSoon ? 'bg-orange-100' : 'bg-blue-100'}`}>
                        <CalendarIcon className={`h-4 w-4 ${isSoon ? 'text-orange-600' : 'text-blue-600'}`} />
                      </div>
                      <div>
                        <div className="font-medium">{payment.debtName}</div>
                        <div className="text-sm text-muted-foreground">
                          {getFrequencyLabel(payment.frequency)} • ${payment.amount.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${isSoon ? 'text-orange-600' : ''}`}>
                        {format(new Date(payment.nextPaymentDate), "MMM d")}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
                      </div>
                    </div>
                  </div>
                )
              })}
            
            {scheduledPayments.filter(p => p.isActive).length === 0 && (
              <div className="text-center py-4 text-muted-foreground">
                No upcoming scheduled payments
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}