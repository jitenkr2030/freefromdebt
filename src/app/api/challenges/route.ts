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

    if (type === 'available') {
      // Return available challenges that user can join
      const availableChallenges = [
        {
          id: 'debt-free-30',
          title: 'Debt-Free in 30 Days',
          description: 'Pay off at least $500 in debt within 30 days',
          type: 'debt_reduction',
          targetValue: 500,
          duration: 30,
          difficulty: 'medium',
          reward: 'Debt Crusher Badge',
          participants: 156
        },
        {
          id: 'budget-master',
          title: 'Budget Master',
          description: 'Stay under budget for all categories for 30 consecutive days',
          type: 'budget_compliance',
          targetValue: 30,
          duration: 30,
          difficulty: 'hard',
          reward: 'Budget Guru Badge',
          participants: 89
        },
        {
          id: 'savings-champion',
          title: 'Savings Champion',
          description: 'Save $1000 in emergency fund within 60 days',
          type: 'savings',
          targetValue: 1000,
          duration: 60,
          difficulty: 'medium',
          reward: 'Savings Hero Badge',
          participants: 203
        },
        {
          id: 'payment-streak',
          title: 'Payment Streak',
          description: 'Make on-time payments for 90 consecutive days',
          type: 'payment_consistency',
          targetValue: 90,
          duration: 90,
          difficulty: 'hard',
          reward: 'Consistency Master Badge',
          participants: 67
        },
        {
          id: 'debt-snowball',
          title: 'Debt Snowball Challenge',
          description: 'Pay off 3 smallest debts using the snowball method',
          type: 'debt_count',
          targetValue: 3,
          duration: 120,
          difficulty: 'medium',
          reward: 'Snowball Expert Badge',
          participants: 124
        }
      ]
      
      return NextResponse.json({ challenges: availableChallenges })
    }

    // Return user's active challenges
    const challenges = await db.challenge.findMany({
      where: {
        userId: session.user.id,
        status: 'active'
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ challenges })
  } catch (error) {
    console.error('Error fetching challenges:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { challengeId, title, description, type, targetValue, duration, reward } = await request.json()

    if (!challengeId || !title || !description || !type || !targetValue || !duration || !reward) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if user already has an active challenge of this type
    const existingChallenge = await db.challenge.findFirst({
      where: {
        userId: session.user.id,
        type: type,
        status: 'active'
      }
    })

    if (existingChallenge) {
      return NextResponse.json({ error: 'You already have an active challenge of this type' }, { status: 400 })
    }

    // Calculate start and end dates
    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + duration)

    const challenge = await db.challenge.create({
      data: {
        id: challengeId,
        title,
        description,
        type,
        targetValue,
        currentValue: 0,
        startDate,
        endDate,
        status: 'active',
        reward,
        userId: session.user.id
      }
    })

    return NextResponse.json({ challenge }, { status: 201 })
  } catch (error) {
    console.error('Error creating challenge:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}