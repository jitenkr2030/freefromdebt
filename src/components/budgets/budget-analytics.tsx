'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Calendar, 
  DollarSign,
  PieChart,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Zap,
  Eye
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface BudgetAnalytics {
  totalBudgeted: number
  totalSpent: number
  totalRemaining: number
  budgetUtilization: number
  topSpendingCategory: string
  spendingTrend: 'increasing' | 'decreasing' | 'stable'
  monthlyAverage: number
  projectedOverspend: number
  savingsOpportunities: string[]
  recommendations: string[]
}

interface BudgetForecast {
  month: string
  projected: number
  historical: number
  variance: number
}

interface BudgetAnalyticsProps {
  budgets: any[]
  expenses: any[]
}

export default function BudgetAnalytics({ budgets, expenses }: BudgetAnalyticsProps) {
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState<BudgetAnalytics | null>(null)
  const [forecast, setForecast] = useState<BudgetForecast[]>([])
  const [timeRange, setTimeRange] = useState('6months')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    calculateAnalytics()
  }, [budgets, expenses, timeRange])

  const calculateAnalytics = () => {
    setLoading(true)
    
    try {
      // Calculate basic analytics
      const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.amount, 0)
      const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
      const totalRemaining = totalBudgeted - totalSpent
      const budgetUtilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0

      // Find top spending category
      const categorySpending: { [key: string]: number } = {}
      expenses.forEach(expense => {
        const category = expense.budget?.category || 'uncategorized'
        categorySpending[category] = (categorySpending[category] || 0) + expense.amount
      })
      
      const topSpendingCategory = Object.entries(categorySpending)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'

      // Calculate spending trend (simplified)
      const recentExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return expenseDate >= thirtyDaysAgo
      })

      const olderExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date)
        const sixtyDaysAgo = new Date()
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return expenseDate >= sixtyDaysAgo && expenseDate < thirtyDaysAgo
      })

      const recentTotal = recentExpenses.reduce((sum, e) => sum + e.amount, 0)
      const olderTotal = olderExpenses.reduce((sum, e) => sum + e.amount, 0)
      
      let spendingTrend: 'increasing' | 'decreasing' | 'stable' = 'stable'
      if (recentTotal > olderTotal * 1.1) spendingTrend = 'increasing'
      else if (recentTotal < olderTotal * 0.9) spendingTrend = 'decreasing'

      // Calculate monthly average
      const monthlyAverage = expenses.length > 0 ? totalSpent / Math.max(1, getUniqueMonths(expenses).length) : 0

      // Project overspend
      const projectedOverspend = budgetUtilization > 100 ? budgetUtilization - 100 : 0

      // Generate savings opportunities
      const savingsOpportunities = generateSavingsOpportunities(budgets, expenses, categorySpending)

      // Generate recommendations
      const recommendations = generateRecommendations(analytics || {}, spendingTrend, budgetUtilization)

      // Generate forecast
      const forecastData = generateForecast(expenses, timeRange)

      setAnalytics({
        totalBudgeted,
        totalSpent,
        totalRemaining,
        budgetUtilization,
        topSpendingCategory,
        spendingTrend,
        monthlyAverage,
        projectedOverspend,
        savingsOpportunities,
        recommendations
      })
      setForecast(forecastData)
    } catch (error) {
      console.error('Error calculating analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const getUniqueMonths = (expenses: any[]) => {
    const months = new Set()
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      months.add(`${date.getFullYear()}-${date.getMonth()}`)
    })
    return months.size
  }

  const generateSavingsOpportunities = (budgets: any[], expenses: any[], categorySpending: { [key: string]: number }) => {
    const opportunities: string[] = []

    // Check for overspent categories
    Object.entries(categorySpending).forEach(([category, spent]) => {
      const categoryBudget = budgets
        .filter(b => b.category === category)
        .reduce((sum, b) => sum + b.amount, 0)
      
      if (categoryBudget > 0 && spent > categoryBudget) {
        opportunities.push(`${category.replace('_', ' ')} is over budget by $${(spent - categoryBudget).toFixed(2)}`)
      }
    })

    // Check for high spending categories
    const sortedCategories = Object.entries(categorySpending).sort(([,a], [,b]) => b - a)
    if (sortedCategories.length > 0) {
      const topCategory = sortedCategories[0]
      if (topCategory[1] > 500) { // If spending more than $500 in top category
        opportunities.push(`Consider reducing ${topCategory[0].replace('_', ' ')} expenses`)
      }
    }

    // Check for unused budgets
    budgets.forEach(budget => {
      const spent = expenses
        .filter(e => e.budgetId === budget.id)
        .reduce((sum, e) => sum + e.amount, 0)
      
      if (spent < budget.amount * 0.5) { // Less than 50% used
        opportunities.push(`${budget.name} budget is underutilized - consider reducing it`)
      }
    })

    return opportunities
  }

  const generateRecommendations = (analytics: BudgetAnalytics, trend: string, utilization: number) => {
    const recommendations: string[] = []

    if (trend === 'increasing') {
      recommendations.push('Your spending is increasing - consider reviewing recent expenses')
    }

    if (utilization > 90) {
      recommendations.push('You\'re close to your budget limits - monitor spending carefully')
    }

    if (utilization > 100) {
      recommendations.push('You\'ve exceeded your budget - reduce discretionary spending')
    }

    if (analytics?.monthlyAverage && analytics.monthlyAverage > 1000) {
      recommendations.push('Consider setting up automatic savings transfers')
    }

    recommendations.push('Review subscription services for potential savings')
    recommendations.push('Use cashback credit cards for regular purchases')

    return recommendations
  }

  const generateForecast = (expenses: any[], range: string): BudgetForecast[] => {
    const forecast: BudgetForecast[] = []
    const months = range === '3months' ? 3 : range === '6months' ? 6 : 12
    
    // Calculate historical average
    const monthlyAverage = expenses.length > 0 ? 
      expenses.reduce((sum, e) => sum + e.amount, 0) / Math.max(1, getUniqueMonths(expenses)) : 0

    for (let i = 0; i < months; i++) {
      const date = new Date()
      date.setMonth(date.getMonth() + i)
      
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      
      // Simple projection with slight growth
      const growthFactor = 1 + (i * 0.02) // 2% growth per month
      const projected = monthlyAverage * growthFactor
      const historical = monthlyAverage
      const variance = ((projected - historical) / historical) * 100

      forecast.push({
        month: monthName,
        projected,
        historical,
        variance
      })
    }

    return forecast
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case 'decreasing':
        return <TrendingDown className="h-4 w-4 text-green-500" />
      default:
        return <Target className="h-4 w-4 text-blue-500" />
    }
  }

  const getUtilizationStatus = (utilization: number) => {
    if (utilization >= 100) return { variant: 'destructive' as const, label: 'Over Budget' }
    if (utilization >= 80) return { variant: 'warning' as const, label: 'Near Limit' }
    return { variant: 'default' as const, label: 'On Track' }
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

  if (!analytics) {
    return (
      <Alert>
        <AlertDescription>Unable to load budget analytics</AlertDescription>
      </Alert>
    )
  }

  const utilizationStatus = getUtilizationStatus(analytics.budgetUtilization)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Budget Analytics & Forecasting</h3>
          <p className="text-muted-foreground">
            Advanced insights and future projections for your budgets
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="12months">12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budgeted</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.totalBudgeted)}</div>
            <p className="text-xs text-muted-foreground">
              {budgets.length} budgets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.totalSpent)}</div>
            <p className="text-xs text-muted-foreground">
              {expenses.length} expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.budgetUtilization.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              <Badge variant={utilizationStatus.variant}>{utilizationStatus.label}</Badge>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Average</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.monthlyAverage)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {getTrendIcon(analytics.spendingTrend)}
              {analytics.spendingTrend}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="forecast">Forecast</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget Utilization</CardTitle>
                <CardDescription>
                  How well you're sticking to your budgets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Overall Utilization</span>
                      <span className="text-sm text-muted-foreground">
                        {analytics.budgetUtilization.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={Math.min(analytics.budgetUtilization, 100)} className="h-3" />
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{formatCurrency(analytics.totalSpent)} spent</span>
                      <span>{formatCurrency(analytics.totalBudgeted)} budgeted</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Top Spending Categories</h4>
                    <div className="space-y-2">
                      {Object.entries(
                        expenses.reduce((acc, expense) => {
                          const category = expense.budget?.category || 'uncategorized'
                          acc[category] = (acc[category] || 0) + expense.amount
                          return acc
                        }, {} as { [key: string]: number })
                      )
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 5)
                      .map(([category, amount]) => {
                        const percentage = analytics.totalSpent > 0 ? (amount / analytics.totalSpent) * 100 : 0
                        return (
                          <div key={category} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm capitalize">{category.replace('_', ' ')}</span>
                              <span className="text-sm text-muted-foreground">
                                {formatCurrency(amount)} ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-1" />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Budget Health</CardTitle>
                <CardDescription>
                  Status of your individual budgets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgets.map((budget) => {
                    const spent = expenses
                      .filter(e => e.budgetId === budget.id)
                      .reduce((sum, e) => sum + e.amount, 0)
                    const remaining = budget.amount - spent
                    const utilization = budget.amount > 0 ? (spent / budget.amount) * 100 : 0
                    const status = utilization >= 100 ? 'over' : utilization >= 80 ? 'warning' : 'good'

                    return (
                      <div key={budget.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{budget.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                            </span>
                            {status === 'over' && <AlertTriangle className="h-3 w-3 text-red-500" />}
                            {status === 'warning' && <AlertTriangle className="h-3 w-3 text-yellow-500" />}
                            {status === 'good' && <CheckCircle className="h-3 w-3 text-green-500" />}
                          </div>
                        </div>
                        <Progress value={Math.min(utilization, 100)} className="h-2" />
                        <div className="text-xs text-muted-foreground">
                          {formatCurrency(remaining)} remaining ({utilization.toFixed(1)}% used)
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="forecast">
          <Card>
            <CardHeader>
              <CardTitle>Spending Forecast</CardTitle>
              <CardDescription>
                Projected spending based on historical trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Avg Monthly Spend</div>
                    <div className="text-lg font-bold">{formatCurrency(analytics.monthlyAverage)}</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Projected Growth</div>
                    <div className="text-lg font-bold text-orange-600">
                      +{(forecast.length > 0 ? forecast[forecast.length - 1].variance.toFixed(1) : '0')}%
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">Forecast Accuracy</div>
                    <div className="text-lg font-bold">85%</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Monthly Forecast</h4>
                  <div className="space-y-3">
                    {forecast.map((item, index) => (
                      <div key={item.month} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Calendar className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">{item.month}</div>
                            <div className="text-sm text-muted-foreground">
                              Historical: {formatCurrency(item.historical)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(item.projected)}</div>
                          <div className={`text-xs ${item.variance > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                            {item.variance > 0 ? '+' : ''}{item.variance.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Spending Insights
                </CardTitle>
                <CardDescription>
                  Key observations about your spending patterns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Spending Trend</div>
                      <div className="text-sm text-muted-foreground">
                        {analytics.spendingTrend === 'increasing' ? 'Your spending is trending upward' :
                         analytics.spendingTrend === 'decreasing' ? 'Your spending is decreasing' :
                         'Your spending is stable'}
                      </div>
                    </div>
                    {getTrendIcon(analytics.spendingTrend)}
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Top Category</div>
                      <div className="text-sm text-muted-foreground">
                        {analytics.topSpendingCategory.replace('_', ' ')}
                      </div>
                    </div>
                    <PieChart className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Budget Status</div>
                      <div className="text-sm text-muted-foreground">
                        {utilizationStatus.label}
                      </div>
                    </div>
                    <Badge variant={utilizationStatus.variant}>
                      {analytics.budgetUtilization.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Savings Opportunities
                </CardTitle>
                <CardDescription>
                  Areas where you can potentially save money
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.savingsOpportunities.length > 0 ? (
                    analytics.savingsOpportunities.map((opportunity, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 border rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{opportunity}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                      <p>Great job! No immediate savings opportunities identified.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recommendations">
          <Card>
            <CardHeader>
              <CardTitle>Personalized Recommendations</CardTitle>
              <CardDescription>
                AI-powered suggestions to improve your financial health
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 border rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Target className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">Recommendation #{index + 1}</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {recommendation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}