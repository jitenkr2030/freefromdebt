'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { CreditCard, TrendingUp, Target, Award, DollarSign, Calendar, Settings, Bell } from 'lucide-react'
import DebtManager from '@/components/debts/debt-manager'
import BudgetManager from '@/components/budgets/budget-manager'
import AIAdvisor from '@/components/ai/ai-advisor'
import GamificationDashboard from '@/components/gamification/gamification-dashboard'
import ReportsAnalytics from '@/components/reports/reports-analytics'
import DataManager from '@/components/data/data-manager'

interface DashboardStats {
  totalDebt: number
  totalPaid: number
  monthlyPayment: number
  payoffDate: string
  payoffProgress: number
  activeDebts: number
  activeBudgets: number
  achievementsCount: number
  streak: number
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchDashboardStats()
    }
  }, [session])

  const fetchDashboardStats = async () => {
    try {
      const [debtsResponse, paymentsResponse, gamificationResponse] = await Promise.all([
        fetch('/api/debts'),
        fetch('/api/payments'),
        fetch('/api/gamification?type=progress')
      ])

      if (!debtsResponse.ok || !paymentsResponse.ok || !gamificationResponse.ok) {
        throw new Error('Failed to fetch dashboard data')
      }

      const debts = await debtsResponse.json()
      const payments = await paymentsResponse.json()
      const gamificationData = await gamificationResponse.json()

      const totalDebt = debts.reduce((sum: number, debt: any) => sum + debt.currentBalance, 0)
      const totalInitialDebt = debts.reduce((sum: number, debt: any) => sum + debt.initialAmount, 0)
      const totalPaid = payments.reduce((sum: number, payment: any) => sum + payment.amount, 0)
      const monthlyPayment = debts.reduce((sum: number, debt: any) => sum + debt.minimumPayment, 0)
      const payoffProgress = totalInitialDebt > 0 ? ((totalInitialDebt - totalDebt) / totalInitialDebt) * 100 : 0

      // Calculate estimated payoff date (simplified)
      const monthsToPayoff = totalDebt > 0 && monthlyPayment > 0 ? Math.ceil(totalDebt / monthlyPayment) : 0
      const payoffDate = monthsToPayoff > 0 ? 
        new Date(Date.now() + monthsToPayoff * 30 * 24 * 60 * 60 * 1000).toLocaleDateString() : 
        'N/A'

      setStats({
        totalDebt,
        totalPaid,
        monthlyPayment,
        payoffDate,
        payoffProgress,
        activeDebts: debts.filter((debt: any) => debt.status === 'active').length,
        activeBudgets: gamificationData.activeBudgets || 0,
        achievementsCount: gamificationData.achievementsCount || 0,
        streak: gamificationData.streak || 0
      })
    } catch (err) {
      setError('Failed to load dashboard data')
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-4" />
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

  if (status === 'unauthenticated') {
    return null // Will redirect to signin
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertDescription>No data available. Start by adding your first debt!</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">FreeFromDebt Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your financial overview.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Award className="h-3 w-3" />
            {stats.achievementsCount} Achievements
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            {stats.streak} Day Streak
          </Badge>
          <Button variant="outline" size="sm" asChild>
            <a href="/notifications">
              <Bell className="h-4 w-4 mr-1" />
              Notifications
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="/settings">
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </a>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Debt</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalDebt.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeDebts} active debts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalPaid.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Lifetime payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Payment</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.monthlyPayment.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Minimum required
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payoff Date</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.payoffDate}</div>
            <p className="text-xs text-muted-foreground">
              Estimated completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Debt Payoff Progress</CardTitle>
          <CardDescription>
            Your overall progress towards becoming debt-free
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">{stats.payoffProgress.toFixed(1)}%</span>
            </div>
            <Progress value={stats.payoffProgress} className="h-2" />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>$0</span>
              <span>${(stats.totalDebt + stats.totalPaid).toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs defaultValue="debts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="debts">Debts</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="ai-advisor">AI Advisor</TabsTrigger>
          <TabsTrigger value="gamification">Gamification</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>

        <TabsContent value="debts">
          <DebtManager onDebtUpdate={fetchDashboardStats} />
        </TabsContent>

        <TabsContent value="budgets">
          <BudgetManager onBudgetUpdate={fetchDashboardStats} />
        </TabsContent>

        <TabsContent value="ai-advisor">
          <AIAdvisor />
        </TabsContent>

        <TabsContent value="gamification">
          <GamificationDashboard />
        </TabsContent>

        <TabsContent value="reports">
          <ReportsAnalytics />
        </TabsContent>

        <TabsContent value="data">
          <DataManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}