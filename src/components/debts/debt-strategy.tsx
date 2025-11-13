'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Clock, 
  DollarSign,
  Zap,
  Award,
  Info
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface Debt {
  id: string
  name: string
  type: string
  currentBalance: number
  interestRate: number
  minimumPayment: number
}

interface StrategyComparison {
  strategy: string
  totalInterest: number
  payoffTime: number
  monthlyPayment: number
  totalPaid: number
  paymentOrder: string[]
}

interface DebtStrategyProps {
  debts: Debt[]
  onStrategySelect: (strategy: string) => void
  currentStrategy: string
}

export default function DebtStrategy({ debts, onStrategySelect, currentStrategy }: DebtStrategyProps) {
  const [loading, setLoading] = useState(false)
  const [comparisons, setComparisons] = useState<StrategyComparison[]>([])
  const [selectedStrategy, setSelectedStrategy] = useState(currentStrategy)

  useEffect(() => {
    if (debts.length > 0) {
      calculateStrategies()
    }
  }, [debts])

  const calculateStrategies = async () => {
    setLoading(true)
    
    try {
      // Calculate both strategies
      const snowball = calculateSnowballStrategy(debts)
      const avalanche = calculateAvalancheStrategy(debts)
      
      setComparisons([snowball, avalanche])
    } catch (error) {
      console.error('Error calculating strategies:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateSnowballStrategy = (debts: Debt[]): StrategyComparison => {
    const sortedDebts = [...debts].sort((a, b) => a.currentBalance - b.currentBalance)
    return calculateStrategyPayoff(sortedDebts, 'snowball')
  }

  const calculateAvalancheStrategy = (debts: Debt[]): StrategyComparison => {
    const sortedDebts = [...debts].sort((a, b) => b.interestRate - a.interestRate)
    return calculateStrategyPayoff(sortedDebts, 'avalanche')
  }

  const calculateStrategyPayoff = (sortedDebts: Debt[], strategy: string): StrategyComparison => {
    let totalInterest = 0
    let payoffTime = 0
    let monthlyPayment = sortedDebts.reduce((sum, debt) => sum + debt.minimumPayment, 0)
    let totalPaid = 0
    
    const paymentOrder = sortedDebts.map(debt => debt.name)
    
    // Simplified calculation - in a real app, this would be more complex
    const remainingDebts = sortedDebts.map(debt => ({ ...debt }))
    
    while (remainingDebts.length > 0) {
      payoffTime++
      
      // Make minimum payments on all debts
      remainingDebts.forEach(debt => {
        const interest = (debt.currentBalance * debt.interestRate / 100) / 12
        totalInterest += interest
        
        const payment = Math.min(debt.minimumPayment, debt.currentBalance + interest)
        debt.currentBalance = Math.max(0, debt.currentBalance + interest - payment)
        totalPaid += payment
      })
      
      // Apply extra payment to the target debt
      const targetDebt = remainingDebts[0]
      if (targetDebt.currentBalance > 0) {
        const extraPayment = Math.min(100, targetDebt.currentBalance) // Assume $100 extra payment
        targetDebt.currentBalance -= extraPayment
        totalPaid += extraPayment
      }
      
      // Remove paid-off debts
      for (let i = remainingDebts.length - 1; i >= 0; i--) {
        if (remainingDebts[i].currentBalance <= 0) {
          remainingDebts.splice(i, 1)
        }
      }
    }
    
    return {
      strategy,
      totalInterest,
      payoffTime,
      monthlyPayment,
      totalPaid,
      paymentOrder
    }
  }

  const handleStrategySelect = (strategy: string) => {
    setSelectedStrategy(strategy)
    onStrategySelect(strategy)
  }

  const getStrategyDescription = (strategy: string) => {
    switch (strategy) {
      case 'snowball':
        return 'Pay off smallest debts first for quick wins and motivation'
      case 'avalanche':
        return 'Pay off highest interest debts first to save money on interest'
      default:
        return ''
    }
  }

  const getStrategyIcon = (strategy: string) => {
    switch (strategy) {
      case 'snowball':
        return <TrendingUp className="h-5 w-5" />
      case 'avalanche':
        return <TrendingDown className="h-5 w-5" />
      default:
        return <Target className="h-5 w-5" />
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatMonths = (months: number) => {
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12
    
    if (years > 0) {
      return remainingMonths > 0 ? `${years}y ${remainingMonths}m` : `${years}y`
    }
    return `${remainingMonths}m`
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-20" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <Skeleton key={j} className="h-4 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (debts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <Target className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Debts to Compare</h3>
          <p className="text-muted-foreground text-center">
            Add some debts first to compare payoff strategies.
          </p>
        </CardContent>
      </Card>
    )
  }

  const bestStrategy = comparisons.length > 0 ? 
    comparisons.reduce((best, current) => 
      current.totalInterest < best.totalInterest ? current : best
    ) : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Debt Payoff Strategies</h3>
          <p className="text-muted-foreground">
            Compare different methods to find the best approach for you
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Info className="h-3 w-3" />
          {debts.length} debts
        </Badge>
      </div>

      {bestStrategy && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Recommendation:</strong> The {bestStrategy.strategy} method could save you 
            {comparisons.length > 1 && (
              <span> {formatCurrency(Math.abs(comparisons[0].totalInterest - comparisons[1].totalInterest))} in interest</span>
            )} compared to the alternative.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {comparisons.map((comparison) => (
          <Card 
            key={comparison.strategy} 
            className={`cursor-pointer transition-all ${
              selectedStrategy === comparison.strategy 
                ? 'ring-2 ring-primary border-primary' 
                : 'hover:shadow-md'
            }`}
            onClick={() => handleStrategySelect(comparison.strategy)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStrategyIcon(comparison.strategy)}
                  <CardTitle className="capitalize">{comparison.strategy} Method</CardTitle>
                  {selectedStrategy === comparison.strategy && (
                    <Badge variant="default">Selected</Badge>
                  )}
                  {bestStrategy?.strategy === comparison.strategy && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Award className="h-3 w-3" />
                      Best
                    </Badge>
                  )}
                </div>
              </div>
              <CardDescription>
                {getStrategyDescription(comparison.strategy)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-lg font-bold">{formatMonths(comparison.payoffTime)}</div>
                    <div className="text-xs text-muted-foreground">Time to Payoff</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-lg font-bold">{formatCurrency(comparison.totalInterest)}</div>
                    <div className="text-xs text-muted-foreground">Total Interest</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Monthly Payment</span>
                    <span className="text-sm text-muted-foreground">
                      {formatCurrency(comparison.monthlyPayment)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Paid</span>
                    <span className="text-sm text-muted-foreground">
                      {formatCurrency(comparison.totalPaid)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Payment Order:</div>
                  <div className="space-y-1">
                    {comparison.paymentOrder.map((debtName, index) => (
                      <div key={debtName} className="flex items-center gap-2 text-sm">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                          {index + 1}
                        </div>
                        <span>{debtName}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  variant={selectedStrategy === comparison.strategy ? "default" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleStrategySelect(comparison.strategy)
                  }}
                >
                  {selectedStrategy === comparison.strategy ? (
                    <>
                      <Zap className="mr-2 h-4 w-4" />
                      Active Strategy
                    </>
                  ) : (
                    <>
                      <Target className="mr-2 h-4 w-4" />
                      Select Strategy
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Strategy Comparison</CardTitle>
          <CardDescription>
            Side-by-side comparison of both payoff methods
          </CardDescription>
        </CardHeader>
        <CardContent>
          {comparisons.length === 2 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-2">Interest Savings</div>
                  <div className="text-lg font-bold text-green-600">
                    {formatCurrency(Math.abs(comparisons[0].totalInterest - comparisons[1].totalInterest))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    with {bestStrategy?.strategy} method
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-2">Time Difference</div>
                  <div className="text-lg font-bold">
                    {formatMonths(Math.abs(comparisons[0].payoffTime - comparisons[1].payoffTime))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {comparisons[0].payoffTime < comparisons[1].payoffTime ? 'Snowball faster' : 'Avalanche faster'}
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-2">Recommendation</div>
                  <div className="text-lg font-bold">
                    {bestStrategy?.strategy === 'snowball' ? 'Snowball' : 'Avalanche'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Based on your debt profile
                  </div>
                </div>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="snowball">Snowball Details</TabsTrigger>
                  <TabsTrigger value="avalanche">Avalanche Details</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    <p className="mb-2">
                      <strong>Snowball Method:</strong> Pay off debts from smallest to largest balance. 
                      This provides quick wins and psychological motivation as you eliminate debts faster.
                    </p>
                    <p>
                      <strong>Avalanche Method:</strong> Pay off debts from highest to lowest interest rate. 
                      This saves the most money on interest payments over time.
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="snowball">
                  <div className="space-y-2">
                    <h4 className="font-medium">Snowball Method Benefits:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Quick psychological wins from eliminating small debts</li>
                      <li>• Simple to understand and implement</li>
                      <li>• Builds momentum as you progress</li>
                      <li>• Reduces number of payments faster</li>
                    </ul>
                  </div>
                </TabsContent>
                
                <TabsContent value="avalanche">
                  <div className="space-y-2">
                    <h4 className="font-medium">Avalanche Method Benefits:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Saves the most money on interest</li>
                      <li>• Mathematically optimal approach</li>
                      <li>• Reduces overall debt cost faster</li>
                      <li>• Better for high-interest debt situations</li>
                    </ul>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <div className="text-center text-muted-foreground">
              Calculate strategies to see comparison
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}