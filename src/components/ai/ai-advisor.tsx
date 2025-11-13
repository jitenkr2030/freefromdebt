'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Brain, TrendingUp, Target, DollarSign, RefreshCw, Lightbulb } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface AIAdvice {
  id: string
  type: string
  advice: string
  context: string
  createdAt: string
}

export default function AIAdvisor() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [adviceHistory, setAdviceHistory] = useState<AIAdvice[]>([])
  const [currentAdvice, setCurrentAdvice] = useState('')
  const [adviceType, setAdviceType] = useState('debt_strategy')
  const [availableAmount, setAvailableAmount] = useState('')
  const [customQuestion, setCustomQuestion] = useState('')

  useEffect(() => {
    fetchAdviceHistory()
  }, [])

  const fetchAdviceHistory = async () => {
    try {
      const response = await fetch('/api/ai-advice/history')
      if (!response.ok) {
        throw new Error('Failed to fetch advice history')
      }
      const data = await response.json()
      setAdviceHistory(data.adviceHistory || [])
    } catch (err) {
      console.error('Failed to fetch advice history:', err)
      setAdviceHistory([])
    }
  }

  const generateAdvice = async () => {
    setLoading(true)
    setError('')
    setCurrentAdvice('')

    try {
      const response = await fetch('/api/ai-advice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: adviceType,
          context: {
            availableAmount: availableAmount ? parseFloat(availableAmount) : undefined,
            customQuestion: adviceType === 'custom' ? customQuestion : undefined
          }
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate advice')
      }

      const data = await response.json()
      setCurrentAdvice(data.advice)
      await fetchAdviceHistory()
    } catch (err) {
      setError('Failed to generate AI advice')
      console.error('AI advice error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getAdviceTypeDescription = (type: string) => {
    switch (type) {
      case 'debt_strategy':
        return 'Get personalized debt payoff strategy recommendations based on your current debts and financial situation.'
      case 'budget_optimization':
        return 'Receive AI-powered suggestions to optimize your budgets and reduce unnecessary spending.'
      case 'payment_allocation':
        return 'Get optimal payment allocation advice to maximize your debt payoff efficiency.'
      case 'savings_goals':
        return 'Create and optimize savings goals based on your income, expenses, and financial objectives.'
      case 'investment_advice':
        return 'Get personalized investment recommendations for your risk tolerance and financial goals.'
      case 'retirement_planning':
        return 'Plan for retirement with personalized savings rate and investment strategy recommendations.'
      case 'credit_score':
        return 'Get actionable advice to improve your credit score and maintain healthy credit habits.'
      case 'custom':
        return 'Ask any financial question and get personalized AI-powered advice.'
      default:
        return 'Get personalized financial advice.'
    }
  }

  const getAdviceTypeIcon = (type: string) => {
    switch (type) {
      case 'debt_strategy':
        return <TrendingUp className="h-5 w-5" />
      case 'budget_optimization':
        return <Target className="h-5 w-5" />
      case 'payment_allocation':
        return <DollarSign className="h-5 w-5" />
      case 'savings_goals':
        return <Target className="h-5 w-5" />
      case 'investment_advice':
        return <TrendingUp className="h-5 w-5" />
      case 'retirement_planning':
        return <Target className="h-5 w-5" />
      case 'credit_score':
        return <TrendingUp className="h-5 w-5" />
      case 'custom':
        return <Lightbulb className="h-5 w-5" />
      default:
        return <Lightbulb className="h-5 w-5" />
    }
  }

  const formatAdviceType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Financial Advisor</h2>
          <p className="text-muted-foreground">
            Get personalized financial advice powered by AI
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="h-3 w-3" />
          AI-Powered
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Advice Generator */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Generate Advice</CardTitle>
            <CardDescription>
              Choose the type of financial advice you need
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adviceType">Advice Type</Label>
              <Select value={adviceType} onValueChange={setAdviceType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="debt_strategy">Debt Strategy</SelectItem>
                  <SelectItem value="budget_optimization">Budget Optimization</SelectItem>
                  <SelectItem value="payment_allocation">Payment Allocation</SelectItem>
                  <SelectItem value="savings_goals">Savings Goals</SelectItem>
                  <SelectItem value="investment_advice">Investment Advice</SelectItem>
                  <SelectItem value="retirement_planning">Retirement Planning</SelectItem>
                  <SelectItem value="credit_score">Credit Score Improvement</SelectItem>
                  <SelectItem value="custom">Custom Question</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                {getAdviceTypeDescription(adviceType)}
              </p>
            </div>

            {adviceType === 'payment_allocation' && (
              <div className="space-y-2">
                <Label htmlFor="availableAmount">Available Amount ($)</Label>
                <Input
                  id="availableAmount"
                  type="number"
                  step="0.01"
                  placeholder="Enter amount available for debt payments"
                  value={availableAmount}
                  onChange={(e) => setAvailableAmount(e.target.value)}
                />
              </div>
            )}

            {adviceType === 'custom' && (
              <div className="space-y-2">
                <Label htmlFor="customQuestion">Your Financial Question</Label>
                <textarea
                  id="customQuestion"
                  className="w-full p-3 border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[80px] rounded-md"
                  placeholder="Ask any financial question..."
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                />
              </div>
            )}

            <Button 
              onClick={generateAdvice} 
              disabled={loading || (adviceType === 'custom' && !customQuestion.trim())}
              className="w-full"
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-4 w-4" />
                  Generate Advice
                </>
              )}
            </Button>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Current Advice */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getAdviceTypeIcon(adviceType)}
              {formatAdviceType(adviceType)} Advice
            </CardTitle>
            <CardDescription>
              AI-powered personalized financial recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : currentAdvice ? (
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {currentAdvice}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Ready for AI Advice</h3>
                <p className="text-muted-foreground mb-4">
                  Select an advice type and click "Generate Advice" to get personalized financial recommendations.
                </p>
                <Button onClick={generateAdvice} disabled={loading}>
                  <Brain className="mr-2 h-4 w-4" />
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Advice History */}
      <Card>
        <CardHeader>
          <CardTitle>Advice History</CardTitle>
          <CardDescription>
            Your previous AI financial advice sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {adviceHistory.length === 0 ? (
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Advice History</h3>
              <p className="text-muted-foreground">
                Generate your first AI advice to see it appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {adviceHistory.map((advice, index) => (
                <div key={advice.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getAdviceTypeIcon(advice.type)}
                      <Badge variant="outline">
                        {formatAdviceType(advice.type)}
                      </Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(advice.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="text-sm text-muted-foreground">
                    {advice.advice.substring(0, 200)}...
                    <Button variant="link" className="p-0 h-auto text-sm">
                      Read more
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common financial advice requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-start space-y-2"
              onClick={() => {
                setAdviceType('debt_strategy')
                generateAdvice()
              }}
            >
              <TrendingUp className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Optimize Debt Strategy</div>
                <div className="text-xs text-muted-foreground">
                  Find the best payoff method
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-start space-y-2"
              onClick={() => {
                setAdviceType('budget_optimization')
                generateAdvice()
              }}
            >
              <Target className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Reduce Spending</div>
                <div className="text-xs text-muted-foreground">
                  Find savings opportunities
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-start space-y-2"
              onClick={() => {
                setAdviceType('savings_goals')
                generateAdvice()
              }}
            >
              <Target className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Savings Goals</div>
                <div className="text-xs text-muted-foreground">
                  Plan your financial future
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col items-start space-y-2"
              onClick={() => {
                setAdviceType('custom')
                setCustomQuestion('What should I do with an extra $500 per month?')
              }}
            >
              <Lightbulb className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Custom Question</div>
                <div className="text-xs text-muted-foreground">
                  Get personalized advice
                </div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}