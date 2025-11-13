'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Trophy, 
  Target, 
  Calendar, 
  Users, 
  Star,
  CheckCircle,
  Clock,
  Plus,
  Zap
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface Challenge {
  id: string
  title: string
  description: string
  type: string
  targetValue: number
  currentValue: number
  startDate: string
  endDate: string
  status: string
  reward: string
}

interface AvailableChallenge {
  id: string
  title: string
  description: string
  type: string
  targetValue: number
  duration: number
  difficulty: string
  reward: string
  participants: number
}

export default function ChallengeManager() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeChallenges, setActiveChallenges] = useState<Challenge[]>([])
  const [availableChallenges, setAvailableChallenges] = useState<AvailableChallenge[]>([])
  const [joiningChallenge, setJoiningChallenge] = useState<string | null>(null)

  useEffect(() => {
    fetchChallenges()
  }, [])

  const fetchChallenges = async () => {
    try {
      const [activeResponse, availableResponse] = await Promise.all([
        fetch('/api/challenges'),
        fetch('/api/challenges?type=available')
      ])

      if (!activeResponse.ok || !availableResponse.ok) {
        throw new Error('Failed to fetch challenges')
      }

      const activeData = await activeResponse.json()
      const availableData = await availableResponse.json()

      setActiveChallenges(activeData.challenges || [])
      setAvailableChallenges(availableData.challenges || [])
    } catch (err) {
      setError('Failed to load challenges')
      console.error('Challenges fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const joinChallenge = async (challenge: AvailableChallenge) => {
    setJoiningChallenge(challenge.id)
    try {
      const response = await fetch('/api/challenges', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          challengeId: challenge.id,
          title: challenge.title,
          description: challenge.description,
          type: challenge.type,
          targetValue: challenge.targetValue,
          duration: challenge.duration,
          reward: challenge.reward
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to join challenge')
      }

      await fetchChallenges() // Refresh challenges
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join challenge')
    } finally {
      setJoiningChallenge(null)
    }
  }

  const updateChallengeProgress = async (challengeId: string, currentValue: number) => {
    try {
      const response = await fetch(`/api/challenges/${challengeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ currentValue })
      })

      if (!response.ok) {
        throw new Error('Failed to update challenge progress')
      }

      const data = await response.json()
      
      // Show achievement notification if challenge was completed
      if (data.achievement) {
        // You could implement a toast notification here
        console.log('Achievement unlocked:', data.achievement)
      }

      await fetchChallenges() // Refresh challenges
    } catch (err) {
      setError('Failed to update challenge progress')
      console.error('Challenge update error:', err)
    }
  }

  const leaveChallenge = async (challengeId: string) => {
    try {
      const response = await fetch(`/api/challenges/${challengeId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to leave challenge')
      }

      await fetchChallenges() // Refresh challenges
    } catch (err) {
      setError('Failed to leave challenge')
      console.error('Challenge leave error:', err)
    }
  }

  const getChallengeProgress = (challenge: Challenge) => {
    return Math.min((challenge.currentValue / challenge.targetValue) * 100, 100)
  }

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      easy: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      hard: 'bg-red-100 text-red-800'
    }
    return colors[difficulty as keyof typeof colors] || colors.medium
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      completed: 'secondary',
      expired: 'destructive',
      pending: 'outline'
    } as const

    const labels = {
      active: 'Active',
      completed: 'Completed',
      expired: 'Expired',
      pending: 'Pending'
    }

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    )
  }

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate)
    const now = new Date()
    const diffTime = end.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <h3 className="text-xl font-semibold">Challenge Manager</h3>
          <p className="text-muted-foreground">
            Join challenges and compete with others to earn rewards
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Trophy className="h-3 w-3" />
          {activeChallenges.length} Active
        </Badge>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active">My Challenges</TabsTrigger>
          <TabsTrigger value="available">Available Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <div className="space-y-4">
            {activeChallenges.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Challenges</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Join a challenge to start competing and earning rewards!
                  </p>
                  <Button onClick={() => document.querySelector('[value="available"]')?.click()}>
                    Browse Challenges
                  </Button>
                </CardContent>
              </Card>
            ) : (
              activeChallenges.map((challenge) => {
                const progress = getChallengeProgress(challenge)
                const daysRemaining = getDaysRemaining(challenge.endDate)
                const isOverdue = daysRemaining < 0

                return (
                  <Card key={challenge.id} className="transition-all hover:shadow-md">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{challenge.title}</CardTitle>
                        {getStatusBadge(challenge.status)}
                      </div>
                      <CardDescription>{challenge.description}</CardDescription>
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
                            <span>{challenge.currentValue} / {challenge.targetValue}</span>
                            <span className="capitalize">{challenge.type.replace('_', ' ')}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Time Remaining:</span>
                            <div className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                              {isOverdue ? 'Overdue' : `${daysRemaining} days`}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Reward:</span>
                            <div className="font-medium">{challenge.reward}</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {challenge.reward}
                          </Badge>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => leaveChallenge(challenge.id)}
                            >
                              Leave
                            </Button>
                            {challenge.status === 'active' && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  const newValue = prompt('Enter current progress value:', challenge.currentValue.toString())
                                  if (newValue && !isNaN(parseFloat(newValue))) {
                                    updateChallengeProgress(challenge.id, parseFloat(newValue))
                                  }
                                }}
                              >
                                Update Progress
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="available">
          <div className="space-y-4">
            {availableChallenges.map((challenge) => (
              <Card key={challenge.id} className="transition-all hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{challenge.title}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={getDifficultyColor(challenge.difficulty)}>
                        {challenge.difficulty}
                      </Badge>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {challenge.participants}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{challenge.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Duration:</span>
                        <div className="font-medium">{challenge.duration} days</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Target:</span>
                        <div className="font-medium">
                          {challenge.type.includes('debt') || challenge.type.includes('savings') ? '$' : ''}
                          {challenge.targetValue}
                          {challenge.type.includes('debt_count') ? ' debts' : ''}
                          {challenge.type.includes('payment_consistency') ? ' days' : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Trophy className="h-3 w-3" />
                        {challenge.reward}
                      </Badge>
                      <Button
                        onClick={() => joinChallenge(challenge)}
                        disabled={joiningChallenge === challenge.id}
                        className="flex items-center gap-1"
                      >
                        {joiningChallenge === challenge.id ? (
                          <Clock className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                        Join Challenge
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}