'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Award, 
  Target, 
  TrendingUp, 
  Calendar, 
  Star, 
  Trophy,
  Zap,
  CheckCircle,
  Clock,
  Flame
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import MilestoneManager from './milestone-manager'
import ChallengeManager from './challenge-manager'

interface Milestone {
  id: string
  title: string
  description: string
  targetAmount: number
  currentAmount: number
  category: string
  status: string
  createdAt: string
  completedAt?: string
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: string
  points: number
  unlockedAt: string
}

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

interface GamificationStats {
  totalDebt: number
  totalPaid: number
  payoffProgress: number
  milestonesCount: number
  achievementsCount: number
  challengesCount: number
  streak: number
}

export default function GamificationDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState<GamificationStats | null>(null)
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [challenges, setChallenges] = useState<Challenge[]>([])

  useEffect(() => {
    fetchGamificationData()
  }, [])

  const fetchGamificationData = async () => {
    try {
      const [progressResponse, milestonesResponse, achievementsResponse, challengesResponse] = await Promise.all([
        fetch('/api/gamification?type=progress'),
        fetch('/api/gamification?type=milestones'),
        fetch('/api/gamification?type=achievements'),
        fetch('/api/gamification?type=challenges')
      ])

      if (!progressResponse.ok || !milestonesResponse.ok || !achievementsResponse.ok || !challengesResponse.ok) {
        throw new Error('Failed to fetch gamification data')
      }

      const progressData = await progressResponse.json()
      const milestonesData = await milestonesResponse.json()
      const achievementsData = await achievementsResponse.json()
      const challengesData = await challengesResponse.json()

      setStats(progressData)
      setMilestones(milestonesData.milestones || [])
      setAchievements(achievementsData.achievements || [])
      setChallenges(challengesData.challenges || [])
    } catch (err) {
      setError('Failed to load gamification data')
      console.error('Gamification fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getMilestoneProgress = (milestone: Milestone) => {
    return Math.min((milestone.currentAmount / milestone.targetAmount) * 100, 100)
  }

  const getChallengeProgress = (challenge: Challenge) => {
    return Math.min((challenge.currentValue / challenge.targetValue) * 100, 100)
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

  const getAchievementIcon = (iconName: string) => {
    const iconMap: { [key: string]: React.ComponentType<any> } = {
      star: Star,
      trophy: Trophy,
      target: Target,
      zap: Zap,
      check: CheckCircle,
      award: Award
    }

    const IconComponent = iconMap[iconName] || Star
    return <IconComponent className="h-6 w-6" />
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
          <h2 className="text-2xl font-bold">Gamification Dashboard</h2>
          <p className="text-muted-foreground">
            Track your progress and unlock achievements
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Flame className="h-3 w-3" />
          {stats?.streak || 0} Day Streak
        </Badge>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payoff Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.payoffProgress.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Debt reduction progress
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Milestones</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.milestonesCount}</div>
              <p className="text-xs text-muted-foreground">
                Goals set
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Achievements</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.achievementsCount}</div>
              <p className="text-xs text-muted-foreground">
                Unlocked
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Challenges</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.challengesCount}</div>
              <p className="text-xs text-muted-foreground">
                In progress
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="milestones" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="manager">Manager</TabsTrigger>
        </TabsList>

        <TabsContent value="milestones">
          <div className="space-y-6">
            {milestones.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Milestones Yet</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Set milestones to track your progress towards specific financial goals.
                  </p>
                  <Button>Create Milestone</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {milestones.map((milestone) => (
                  <Card key={milestone.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{milestone.title}</CardTitle>
                        {getStatusBadge(milestone.status)}
                      </div>
                      <CardDescription>{milestone.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Progress</span>
                            <span className="text-sm text-muted-foreground">
                              {getMilestoneProgress(milestone).toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={getMilestoneProgress(milestone)} className="h-2" />
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>${milestone.currentAmount.toFixed(2)}</span>
                            <span>${milestone.targetAmount.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <Badge variant="outline">{milestone.category}</Badge>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {new Date(milestone.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        {milestone.completedAt && (
                          <div className="flex items-center gap-1 text-sm text-green-600">
                            <CheckCircle className="h-3 w-3" />
                            Completed on {new Date(milestone.completedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="achievements">
          <div className="space-y-6">
            {achievements.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <Award className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Achievements Yet</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Complete financial goals and challenges to unlock achievements!
                  </p>
                  <Button variant="outline">View Available Achievements</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement) => (
                  <Card key={achievement.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-primary/10 rounded-full">
                            {getAchievementIcon(achievement.icon)}
                          </div>
                          <div>
                            <CardTitle className="text-base">{achievement.title}</CardTitle>
                            <CardDescription className="text-xs">
                              {achievement.points} points
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant="secondary">{achievement.category}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {achievement.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Unlocked</span>
                        <span>{new Date(achievement.unlockedAt).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="challenges">
          <div className="space-y-6">
            {challenges.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Challenges</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Join challenges to compete with others and earn rewards!
                  </p>
                  <Button onClick={() => document.querySelector('[value="manager"]')?.click()}>
                    Manage Challenges
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {challenges.map((challenge) => (
                  <Card key={challenge.id}>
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
                              {getChallengeProgress(challenge).toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={getChallengeProgress(challenge)} className="h-2" />
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>{challenge.currentValue} / {challenge.targetValue}</span>
                            <span>{challenge.type}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Start Date:</span>
                            <div className="font-medium">{new Date(challenge.startDate).toLocaleDateString()}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">End Date:</span>
                            <div className="font-medium">{new Date(challenge.endDate).toLocaleDateString()}</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <Badge variant="outline">Reward: {challenge.reward}</Badge>
                          {challenge.status === 'active' && (
                            <Button size="sm" onClick={() => document.querySelector('[value="manager"]')?.click()}>
                              Manage Challenge
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="manager">
          <Tabs defaultValue="milestones" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="milestones">Milestones</TabsTrigger>
              <TabsTrigger value="challenges">Challenges</TabsTrigger>
            </TabsList>
            
            <TabsContent value="milestones">
              <MilestoneManager />
            </TabsContent>
            
            <TabsContent value="challenges">
              <ChallengeManager />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  )
}