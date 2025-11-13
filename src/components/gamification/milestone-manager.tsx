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
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { 
  Target, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  Clock,
  Trophy,
  Star,
  Flag,
  Zap,
  Award
} from 'lucide-react'
import { format } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'

interface Milestone {
  id: string
  title: string
  description: string
  targetAmount: number
  currentAmount: number
  category: string
  targetDate: string
  status: 'active' | 'completed' | 'expired'
  createdAt: string
  completedAt?: string
}

interface MilestoneFormData {
  title: string
  description: string
  targetAmount: string
  category: string
  targetDate: string
}

export default function MilestoneManager() {
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null)
  const [formData, setFormData] = useState<MilestoneFormData>({
    title: '',
    description: '',
    targetAmount: '',
    category: 'debt_payoff',
    targetDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchMilestones()
  }, [])

  const fetchMilestones = async () => {
    try {
      // For now, we'll simulate this data
      // In a real app, you'd fetch from /api/gamification/milestones
      setMilestones([])
    } catch (err) {
      setError('Failed to load milestones')
      console.error('Milestones fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      // For now, we'll simulate creating a milestone
      // In a real app, you'd POST to /api/gamification/milestones
      const newMilestone: Milestone = {
        id: Date.now().toString(),
        title: formData.title,
        description: formData.description,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: 0,
        category: formData.category,
        targetDate: formData.targetDate,
        status: 'active',
        createdAt: new Date().toISOString()
      }

      setMilestones([...milestones, newMilestone])
      setIsDialogOpen(false)
      resetForm()
    } catch (err) {
      setError('Failed to create milestone')
      console.error('Milestone creation error:', err)
    }
  }

  const handleEdit = (milestone: Milestone) => {
    setEditingMilestone(milestone)
    setFormData({
      title: milestone.title,
      description: milestone.description,
      targetAmount: milestone.targetAmount.toString(),
      category: milestone.category,
      targetDate: milestone.targetDate
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this milestone?')) {
      return
    }

    try {
      setMilestones(milestones.filter(m => m.id !== id))
    } catch (err) {
      setError('Failed to delete milestone')
      console.error('Milestone delete error:', err)
    }
  }

  const handleComplete = async (id: string) => {
    try {
      setMilestones(milestones.map(m => 
        m.id === id 
          ? { ...m, status: 'completed' as const, completedAt: new Date().toISOString(), currentAmount: m.targetAmount }
          : m
      ))
    } catch (err) {
      setError('Failed to complete milestone')
      console.error('Milestone completion error:', err)
    }
  }

  const resetForm = () => {
    setEditingMilestone(null)
    setFormData({
      title: '',
      description: '',
      targetAmount: '',
      category: 'debt_payoff',
      targetDate: new Date().toISOString().split('T')[0]
    })
  }

  const getProgressPercentage = (milestone: Milestone) => {
    return Math.min((milestone.currentAmount / milestone.targetAmount) * 100, 100)
  }

  const getCategoryLabel = (category: string) => {
    const labels = {
      debt_payoff: 'Debt Payoff',
      savings_goal: 'Savings Goal',
      expense_reduction: 'Expense Reduction',
      income_goal: 'Income Goal',
      credit_score: 'Credit Score',
      other: 'Other'
    }
    return labels[category as keyof typeof labels] || category
  }

  const getCategoryIcon = (category: string) => {
    const icons = {
      debt_payoff: <Target className="h-4 w-4" />,
      savings_goal: <Star className="h-4 w-4" />,
      expense_reduction: <Trophy className="h-4 w-4" />,
      income_goal: <Zap className="h-4 w-4" />,
      credit_score: <Award className="h-4 w-4" />,
      other: <Flag className="h-4 w-4" />
    }
    return icons[category as keyof typeof icons] || <Flag className="h-4 w-4" />
  }

  const getStatusBadge = (milestone: Milestone) => {
    const isOverdue = new Date(milestone.targetDate) < new Date() && milestone.status === 'active'
    
    if (milestone.status === 'completed') {
      return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>
    }
    if (isOverdue) {
      return <Badge variant="destructive">Overdue</Badge>
    }
    return <Badge variant="secondary">Active</Badge>
  }

  const getDaysRemaining = (targetDate: string) => {
    const target = new Date(targetDate)
    const now = new Date()
    const diffTime = target.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return Math.abs(diffDays)
    return diffDays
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
          <h3 className="text-xl font-bold">Milestone Manager</h3>
          <p className="text-muted-foreground">
            Set and track your financial goals and achievements
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Create Milestone
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingMilestone ? 'Edit Milestone' : 'Create New Milestone'}
              </DialogTitle>
              <DialogDescription>
                Set a financial goal to track your progress and stay motivated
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
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="col-span-3"
                    placeholder="e.g., Pay off Credit Card"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Description
                  </Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="col-span-3"
                    placeholder="Describe your milestone..."
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="targetAmount" className="text-right">
                    Target Amount
                  </Label>
                  <Input
                    id="targetAmount"
                    type="number"
                    step="0.01"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    className="col-span-3"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">
                    Category
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                    required
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debt_payoff">Debt Payoff</SelectItem>
                      <SelectItem value="savings_goal">Savings Goal</SelectItem>
                      <SelectItem value="expense_reduction">Expense Reduction</SelectItem>
                      <SelectItem value="income_goal">Income Goal</SelectItem>
                      <SelectItem value="credit_score">Credit Score</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="targetDate" className="text-right">
                    Target Date
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="col-span-3 justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.targetDate ? format(new Date(formData.targetDate), "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={new Date(formData.targetDate)}
                        onSelect={(date) => {
                          if (date) {
                            setFormData({ ...formData, targetDate: date.toISOString().split('T')[0] })
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  {editingMilestone ? 'Update Milestone' : 'Create Milestone'}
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Milestones</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{milestones.length}</div>
            <p className="text-xs text-muted-foreground">
              Goals set
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {milestones.filter(m => m.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Achievements unlocked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {milestones.filter(m => m.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Active goals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {milestones.length > 0 
                ? Math.round((milestones.filter(m => m.status === 'completed').length / milestones.length) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Milestones Grid */}
      {milestones.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <Target className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Milestones Yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Set financial milestones to track your progress and stay motivated on your journey to financial freedom.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Milestone
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {milestones.map((milestone) => {
            const progress = getProgressPercentage(milestone)
            const daysRemaining = getDaysRemaining(milestone.targetDate)
            const isOverdue = daysRemaining < 0 && milestone.status === 'active'
            
            return (
              <Card key={milestone.id} className={`transition-all hover:shadow-md ${
                milestone.status === 'completed' ? 'border-green-200 bg-green-50' : 
                isOverdue ? 'border-red-200 bg-red-50' : ''
              }`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(milestone.category)}
                      <CardTitle className="text-base">{milestone.title}</CardTitle>
                    </div>
                    {getStatusBadge(milestone)}
                  </div>
                  <CardDescription>{milestone.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">
                          {progress.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                          {milestone.category === 'debt_payoff' ? '$' : ''}
                          {milestone.currentAmount.toFixed(2)}
                          {milestone.category === 'debt_payoff' ? ' paid' : ' completed'}
                        </span>
                        <span>
                          {milestone.category === 'debt_payoff' ? '$' : ''}
                          {milestone.targetAmount.toFixed(2)}
                          {milestone.category === 'debt_payoff' ? ' goal' : ' target'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <Badge variant="outline" className="flex items-center gap-1">
                        {getCategoryIcon(milestone.category)}
                        {getCategoryLabel(milestone.category)}
                      </Badge>
                      <div className={`flex items-center gap-1 ${
                        isOverdue ? 'text-red-600' : 'text-muted-foreground'
                      }`}>
                        <CalendarIcon className="h-3 w-3" />
                        {isOverdue 
                          ? `${daysRemaining} days overdue`
                          : daysRemaining === 0 
                            ? 'Due today'
                            : `${daysRemaining} days left`
                        }
                      </div>
                    </div>

                    {milestone.status === 'completed' && milestone.completedAt && (
                      <div className="flex items-center gap-1 text-sm text-green-600">
                        <CheckCircle className="h-3 w-3" />
                        Completed on {format(new Date(milestone.completedAt), "MMM d, yyyy")}
                      </div>
                    )}

                    <div className="flex justify-end space-x-2">
                      {milestone.status === 'active' && (
                        <Button
                          size="sm"
                          onClick={() => handleComplete(milestone.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Complete
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(milestone)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(milestone.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Your latest milestone updates and achievements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {milestones
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .slice(0, 5)
              .map((milestone) => (
                <div key={milestone.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      milestone.status === 'completed' ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      {getCategoryIcon(milestone.category)}
                    </div>
                    <div>
                      <div className="font-medium">{milestone.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {getCategoryLabel(milestone.category)} • {getProgressPercentage(milestone).toFixed(1)}% complete
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {milestone.status === 'completed' ? 'Completed' : 'In Progress'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(milestone.createdAt), "MMM d")}
                    </div>
                  </div>
                </div>
              ))}
            
            {milestones.length === 0 && (
              <div className="text-center py-4 text-muted-foreground">
                No milestone activity yet
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}