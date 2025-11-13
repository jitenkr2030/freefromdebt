import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unread_only') === 'true'
    const type = searchParams.get('type')

    const userId = session.user.id

    // Build the where clause
    const where: any = { userId }
    if (unreadOnly) {
      where.read = false
    }
    if (type) {
      where.type = type
    }

    // For demo purposes, we'll create some sample notifications
    // In a real app, you'd fetch from a notifications table
    const sampleNotifications = [
      {
        id: '1',
        type: 'payment_reminder',
        title: 'Payment Due Soon',
        message: 'Your credit card payment of $150 is due in 3 days',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
        priority: 'high' as const,
        action: {
          label: 'View Debt',
          url: '/?tab=debts'
        }
      },
      {
        id: '2',
        type: 'goal_alert',
        title: 'Savings Goal Reached!',
        message: 'Congratulations! You\'ve reached your monthly savings goal of $500',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false,
        priority: 'medium' as const
      },
      {
        id: '3',
        type: 'challenge_update',
        title: 'Challenge Progress',
        message: 'You\'re 75% complete with the "No-Spend Week" challenge',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        priority: 'low' as const,
        action: {
          label: 'View Challenge',
          url: '/?tab=gamification'
        }
      },
      {
        id: '4',
        type: 'achievement',
        title: 'New Achievement Unlocked',
        message: 'You\'ve earned the "Debt Crusher" achievement for paying off $1000+',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        priority: 'medium' as const
      },
      {
        id: '5',
        type: 'system',
        title: 'System Maintenance',
        message: 'Scheduled maintenance this weekend. Service may be temporarily unavailable.',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        priority: 'low' as const
      }
    ]

    // Filter notifications based on query parameters
    let filteredNotifications = sampleNotifications
    if (unreadOnly) {
      filteredNotifications = filteredNotifications.filter(n => !n.read)
    }
    if (type) {
      filteredNotifications = filteredNotifications.filter(n => n.type === type)
    }

    return NextResponse.json(filteredNotifications)
  } catch (error) {
    console.error('Notifications fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { type, title, message, priority = 'medium' } = await request.json()
    const userId = session.user.id

    // Create a new notification
    // In a real app, you'd save to a notifications table
    const newNotification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      priority,
      userId
    }

    return NextResponse.json(newNotification, { status: 201 })
  } catch (error) {
    console.error('Notification creation error:', error)
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
  }
}