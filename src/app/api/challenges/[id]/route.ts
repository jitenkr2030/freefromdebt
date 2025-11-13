import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { currentValue, status } = await request.json()
    const challengeId = params.id

    // Find the challenge
    const challenge = await db.challenge.findFirst({
      where: {
        id: challengeId,
        userId: session.user.id
      }
    })

    if (!challenge) {
      return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })
    }

    // Update challenge progress
    const updatedChallenge = await db.challenge.update({
      where: { id: challengeId },
      data: {
        currentValue: currentValue || challenge.currentValue,
        status: status || challenge.status
      }
    })

    // Check if challenge is completed
    if (updatedChallenge.currentValue >= updatedChallenge.targetValue && updatedChallenge.status === 'active') {
      // Mark challenge as completed
      await db.challenge.update({
        where: { id: challengeId },
        data: { status: 'completed' }
      })

      // Create achievement for completing challenge
      await db.achievement.create({
        data: {
          title: `Challenge Completed: ${updatedChallenge.title}`,
          description: `Successfully completed the ${updatedChallenge.title} challenge`,
          icon: 'trophy',
          category: 'challenge',
          points: 100,
          unlockedAt: new Date(),
          userId: session.user.id
        }
      })

      return NextResponse.json({ 
        challenge: { ...updatedChallenge, status: 'completed' },
        achievement: {
          title: `Challenge Completed: ${updatedChallenge.title}`,
          description: `Successfully completed the ${updatedChallenge.title} challenge`,
          icon: 'trophy',
          category: 'challenge',
          points: 100
        }
      })
    }

    return NextResponse.json({ challenge: updatedChallenge })
  } catch (error) {
    console.error('Error updating challenge:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const challengeId = params.id

    // Find and delete the challenge
    const challenge = await db.challenge.findFirst({
      where: {
        id: challengeId,
        userId: session.user.id
      }
    })

    if (!challenge) {
      return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })
    }

    await db.challenge.delete({
      where: { id: challengeId }
    })

    return NextResponse.json({ message: 'Challenge deleted successfully' })
  } catch (error) {
    console.error('Error deleting challenge:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}