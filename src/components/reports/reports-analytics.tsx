'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Download,
  BarChart3,
  PieChart,
  Target,
  Clock,
  Activity
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
  Legend,
  Area,
  AreaChart
} from 'recharts'

interface FinancialData {
  debts: any[]
  payments: any[]
  budgets: any[]
  expenses: any[]
}

interface AnalyticsData {
  totalDebt: number
  totalPaid: number
  monthlyPayment: number
  averageInterestRate: number
  debtReductionRate: number
  budgetUtilization: number
  topSpendingCategory: string
  projectedPayoffDate: string
}

interface ChartData {
  monthlyPayments: { month: string; amount: number }[]
  debtBreakdown: { name: string; value: number; color: string }[]
  budgetPerformance: { category: string; budgeted: number; spent: number }[]
  paymentTrends: { date: string; amount: number; cumulative: number }[]
}

export default function ReportsAnalytics() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeRange, setTimeRange] = useState('6months')
  const [financialData, setFinancialData] = useState<FinancialData | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [chartData, setChartData] = useState<ChartData | null>(null)

  useEffect(() => {
    fetchFinancialData()
  }, [])

  const fetchFinancialData = async () => {
    try {
      const [debtsResponse, paymentsResponse, budgetsResponse, expensesResponse] = await Promise.all([
        fetch('/api/debts'),
        fetch('/api/payments'),
        fetch('/api/budgets'),
        fetch('/api/expenses')
      ])

      if (!debtsResponse.ok || !paymentsResponse.ok || !budgetsResponse.ok || !expensesResponse.ok) {
        throw new Error('Failed to fetch financial data')
      }

      const debts = await debtsResponse.json()
      const payments = await paymentsResponse.json()
      const budgets = await budgetsResponse.json()
      const expenses = await expensesResponse.json()

      setFinancialData({ debts, payments, budgets, expenses })
      calculateAnalytics({ debts, payments, budgets, expenses })
      generateChartData({ debts, payments, budgets, expenses })
    } catch (err) {
      setError('Failed to load financial data')
      console.error('Financial data fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const calculateAnalytics = (data: FinancialData) => {
    const { debts, payments, budgets, expenses } = data

    const totalDebt = debts.reduce((sum, debt) => sum + debt.currentBalance, 0)
    const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0)
    const monthlyPayment = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0)
    const averageInterestRate = debts.length > 0 ? 
      debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length : 0

    // Calculate debt reduction rate (simplified)
    const recentPayments = payments.filter(p => {
      const paymentDate = new Date(p.date)
      const sixMonthsAgo = new Date()
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
      return paymentDate >= sixMonthsAgo
    })
    
    const debtReductionRate = recentPayments.length > 0 ? 
      recentPayments.reduce((sum, p) => sum + p.amount, 0) / 6 : 0

    // Calculate budget utilization
    const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.amount, 0)
    const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
    const budgetUtilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0

    // Find top spending category
    const categorySpending: { [key: string]: number } = {}
    expenses.forEach(expense => {
      const category = expense.budget?.category || 'uncategorized'
      categorySpending[category] = (categorySpending[category] || 0) + expense.amount
    })
    
    const topSpendingCategory = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'

    // Calculate projected payoff date (simplified)
    const monthsToPayoff = totalDebt > 0 && monthlyPayment > 0 ? 
      Math.ceil(totalDebt / monthlyPayment) : 0
    const projectedPayoffDate = monthsToPayoff > 0 ? 
      new Date(Date.now() + monthsToPayoff * 30 * 24 * 60 * 60 * 1000).toLocaleDateString() : 
      'N/A'

    setAnalytics({
      totalDebt,
      totalPaid,
      monthlyPayment,
      averageInterestRate,
      debtReductionRate,
      budgetUtilization,
      topSpendingCategory,
      projectedPayoffDate
    })
  }

  const generateChartData = (data: FinancialData) => {
    const { debts, payments, budgets, expenses } = data

    // Generate monthly payment data
    const monthlyPayments = generateMonthlyPaymentData(payments)
    
    // Generate debt breakdown data
    const debtBreakdown = generateDebtBreakdownData(debts)
    
    // Generate budget performance data
    const budgetPerformance = generateBudgetPerformanceData(budgets, expenses)
    
    // Generate payment trends data
    const paymentTrends = generatePaymentTrendsData(payments)

    setChartData({
      monthlyPayments,
      debtBreakdown,
      budgetPerformance,
      paymentTrends
    })
  }

  const generateMonthlyPaymentData = (payments: any[]) => {
    const monthlyData: { [key: string]: number } = {}
    
    payments.forEach(payment => {
      const date = new Date(payment.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + payment.amount
    })

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6) // Last 6 months
      .map(([month, amount]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        amount
      }))
  }

  const generateDebtBreakdownData = (debts: any[]) => {
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0']
    const debtTypes = debts.reduce((acc, debt) => {
      const type = debt.type || 'other'
      acc[type] = (acc[type] || 0) + debt.currentBalance
      return acc
    }, {} as { [key: string]: number })

    return Object.entries(debtTypes).map(([name, value], index) => ({
      name: name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value,
      color: colors[index % colors.length]
    }))
  }

  const generateBudgetPerformanceData = (budgets: any[], expenses: any[]) => {
    return budgets.map(budget => {
      const spent = expenses
        .filter(expense => expense.budget?.category === budget.category)
        .reduce((sum, expense) => sum + expense.amount, 0)
      
      return {
        category: budget.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        budgeted: budget.amount,
        spent
      }
    })
  }

  const generatePaymentTrendsData = (payments: any[]) => {
    const sortedPayments = payments
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-12) // Last 12 payments

    let cumulative = 0
    return sortedPayments.map(payment => {
      cumulative += payment.amount
      return {
        date: new Date(payment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        amount: payment.amount,
        cumulative
      }
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const exportReport = (format: 'csv' | 'pdf') => {
    // In a real application, this would generate and download a report
    alert(`Exporting report as ${format.toUpperCase()}...`)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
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

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <p className="text-muted-foreground">
            Comprehensive financial insights and reporting
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">Last Month</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => exportReport('csv')}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => exportReport('pdf')}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Debt</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analytics.totalDebt)}</div>
              <p className="text-xs text-muted-foreground">
                Current balance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Payment</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analytics.monthlyPayment)}</div>
              <p className="text-xs text-muted-foreground">
                Minimum required
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Interest Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.averageInterestRate.toFixed(2)}%</div>
              <p className="text-xs text-muted-foreground">
                Weighted average
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payoff Date</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.projectedPayoffDate}</div>
              <p className="text-xs text-muted-foreground">
                Projected completion
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="debts">Debt Analysis</TabsTrigger>
          <TabsTrigger value="budgets">Budget Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Monthly Payment Trends
                </CardTitle>
                <CardDescription>
                  Your payment amounts over the last 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData?.monthlyPayments && chartData.monthlyPayments.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData.monthlyPayments}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Bar dataKey="amount" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No payment data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Debt Breakdown
                </CardTitle>
                <CardDescription>
                  Distribution of your debt by type
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData?.debtBreakdown && chartData.debtBreakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <RechartsPieChart>
                      <Pie
                        data={chartData.debtBreakdown}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {chartData.debtBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No debt data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Budget Performance
                </CardTitle>
                <CardDescription>
                  Budget vs actual spending by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData?.budgetPerformance && chartData.budgetPerformance.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData.budgetPerformance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Bar dataKey="budgeted" fill="#82ca9d" name="Budgeted" />
                      <Bar dataKey="spent" fill="#8884d8" name="Spent" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No budget data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Cumulative Payments
                </CardTitle>
                <CardDescription>
                  Your payment progress over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData?.paymentTrends && chartData.paymentTrends.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={chartData.paymentTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Area type="monotone" dataKey="cumulative" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No payment trends available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="debts">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Debt Breakdown</CardTitle>
                <CardDescription>
                  Detailed analysis of your debt portfolio
                </CardDescription>
              </CardHeader>
              <CardContent>
                {financialData && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">{financialData.debts.length}</div>
                        <div className="text-sm text-muted-foreground">Total Debts</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {formatCurrency(analytics?.totalDebt || 0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Balance</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {analytics?.averageInterestRate.toFixed(2)}%
                        </div>
                        <div className="text-sm text-muted-foreground">Avg Interest</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Debt Types</h4>
                      <div className="space-y-2">
                        {Object.entries(
                          financialData.debts.reduce((acc, debt) => {
                            acc[debt.type] = (acc[debt.type] || 0) + debt.currentBalance
                            return acc
                          }, {} as { [key: string]: number })
                        ).map(([type, amount]) => (
                          <div key={type} className="flex items-center justify-between">
                            <span className="capitalize">{type.replace('_', ' ')}</span>
                            <span className="font-medium">{formatCurrency(amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="budgets">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget Performance</CardTitle>
                <CardDescription>
                  How your budgets are performing over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {financialData && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">{financialData.budgets.length}</div>
                        <div className="text-sm text-muted-foreground">Active Budgets</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {formatCurrency(financialData.budgets.reduce((sum, b) => sum + b.amount, 0))}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Budgeted</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {formatCurrency(financialData.expenses.reduce((sum, e) => sum + e.amount, 0))}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Spent</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Budget Categories</h4>
                      <div className="space-y-2">
                        {Object.entries(
                          financialData.budgets.reduce((acc, budget) => {
                            if (!acc[budget.category]) {
                              acc[budget.category] = { budgeted: 0, spent: 0 }
                            }
                            acc[budget.category].budgeted += budget.amount
                            return acc
                          }, {} as { [key: string]: { budgeted: number; spent: number } })
                        ).map(([category, data]) => {
                          const spent = financialData.expenses
                            .filter(e => e.budget?.category === category)
                            .reduce((sum, e) => sum + e.amount, 0)
                          
                          return (
                            <div key={category} className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="capitalize">{category.replace('_', ' ')}</span>
                                <span className="text-sm text-muted-foreground">
                                  {formatCurrency(spent)} / {formatCurrency(data.budgeted)}
                                </span>
                              </div>
                              <Progress 
                                value={data.budgeted > 0 ? (spent / data.budgeted) * 100 : 0} 
                                className="h-2" 
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Trends</CardTitle>
                <CardDescription>
                  Your payment history and patterns
                </CardDescription>
              </CardHeader>
              <CardContent>
                {financialData && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">{financialData.payments.length}</div>
                        <div className="text-sm text-muted-foreground">Total Payments</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {formatCurrency(financialData.payments.reduce((sum, p) => sum + p.amount, 0))}
                        </div>
                        <div className="text-sm text-muted-foreground">Total Paid</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">
                          {financialData.payments.length > 0 ? 
                            formatCurrency(financialData.payments.reduce((sum, p) => sum + p.amount, 0) / financialData.payments.length) : 
                            '$0'
                          }
                        </div>
                        <div className="text-sm text-muted-foreground">Avg Payment</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Recent Payments</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {financialData.payments.slice(0, 10).map((payment) => (
                          <div key={payment.id} className="flex items-center justify-between p-2 border rounded">
                            <div>
                              <div className="font-medium">{payment.debt?.name || 'Unknown Debt'}</div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(payment.date).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">{formatCurrency(payment.amount)}</div>
                              {payment.notes && (
                                <div className="text-xs text-muted-foreground">{payment.notes}</div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}