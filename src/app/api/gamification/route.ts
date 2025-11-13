import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    let data = {}

    switch (type) {
      case 'milestones':
        const milestones = await db.milestone.findMany({
          where: {
            userId: session.user.id
          },
          orderBy: {
            createdAt: 'desc'
          }
        })
        data = { milestones }
        break

      case 'achievements':
        const achievements = await db.achievement.findMany({
          where: {
            userId: session.user.id
          },
          orderBy: {
            unlockedAt: 'desc'
          }
        })
        data = { achievements }
        break

      case 'challenges':
        const challenges = await db.challenge.findMany({
          where: {
            userId: session.user.id
          },
          orderBy: {
            createdAt: 'desc'
          }
        })
        data = { challenges }
        break

      case 'progress':
        const user = await db.user.findUnique({
          where: { id: session.user.id },
          include: {
            debts: true,
            payments: true,
            milestones: true,
            achievements: true,
            challenges: true
          }
        })

        if (!user) {
          return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const totalDebt = user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0)
        const totalPaid = user.payments.reduce((sum, payment) => sum + payment.amount, 0)
        const totalInitialDebt = user.debts.reduce((sum, debt) => sum + debt.initialAmount, 0)
        const payoffProgress = totalInitialDebt > 0 ? ((totalInitialDebt - totalDebt) / totalInitialDebt) * 100 : 0

        data = {
          totalDebt,
          totalPaid,
          payoffProgress,
          milestonesCount: user.milestones.length,
          achievementsCount: user.achievements.length,
          challengesCount: user.challenges.length,
          streak: calculateStreak(user.payments)
        }
        break

      default:
        // Return all gamification data
        const userData = await db.user.findUnique({
          where: { id: session.user.id },
          include: {
            milestones: true,
            achievements: true,
            challenges: true
          }
        })

        if (!userData) {
          return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        data = userData
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching gamification data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function calculateStreak(payments: any[]): number {
  if (payments.length === 0) return 0

  const sortedPayments = payments
    .map(p => new Date(p.date))
    .sort((a, b) => b.getTime() - a.getTime())

  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const paymentDate of sortedPayments) {
    const paymentDay = new Date(paymentDate)
    paymentDay.setHours(0, 0, 0, 0)

    const daysDiff = Math.floor((currentDate.getTime() - paymentDay.getTime()) / (1000 * 60 * 60 * 24))

    if (daysDiff === streak) {
      streak++
    } else {
      break
    }
  }

  return streak
}