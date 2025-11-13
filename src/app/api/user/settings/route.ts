import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

interface UserSettings {
  notifications?: {
    email?: boolean
    push?: boolean
    paymentReminders?: boolean
    goalAlerts?: boolean
    challengeUpdates?: boolean
  }
  preferences?: {
    currency?: string
    dateFormat?: string
    theme?: 'light' | 'dark' | 'system'
    language?: string
  }
  privacy?: {
    profileVisibility?: 'public' | 'private'
    shareProgress?: boolean
    anonymousMode?: boolean
  }
  financial?: {
    defaultPaymentMethod?: string
    autoRoundUp?: boolean
    savingsGoal?: number
    monthlyBudget?: number
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    // Get user settings from database (you might want to create a UserSettings model)
    // For now, we'll return default settings
    const defaultSettings = {
      notifications: {
        email: true,
        push: true,
        paymentReminders: true,
        goalAlerts: true,
        challengeUpdates: true
      },
      preferences: {
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        theme: 'system',
        language: 'en'
      },
      privacy: {
        profileVisibility: 'private',
        shareProgress: false,
        anonymousMode: false
      },
      financial: {
        defaultPaymentMethod: '',
        autoRoundUp: false,
        savingsGoal: 0,
        monthlyBudget: 0
      }
    }

    return NextResponse.json(defaultSettings)
  } catch (error) {
    console.error('Settings fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const settings: UserSettings = await request.json()

    // Update user settings in database
    // For now, we'll just validate and return success
    // In a real implementation, you'd save these to a UserSettings table

    // Validate settings
    if (settings.preferences?.theme && !['light', 'dark', 'system'].includes(settings.preferences.theme)) {
      return NextResponse.json({ error: 'Invalid theme setting' }, { status: 400 })
    }

    if (settings.privacy?.profileVisibility && !['public', 'private'].includes(settings.privacy.profileVisibility)) {
      return NextResponse.json({ error: 'Invalid profile visibility setting' }, { status: 400 })
    }

    // Here you would save the settings to your database
    // For example:
    // await db.userSettings.upsert({
    //   where: { userId },
    //   update: settings,
    //   create: { userId, ...settings }
    // })

    return NextResponse.json({ 
      message: 'Settings updated successfully',
      settings 
    })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}