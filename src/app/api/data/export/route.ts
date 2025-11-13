import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    // Fetch all user data
    const [debts, budgets, payments, achievements, milestones, challenges] = await Promise.all([
      db.debt.findMany({
        where: { userId },
        include: {
          payments: true
        }
      }),
      db.budget.findMany({
        where: { userId }
      }),
      db.payment.findMany({
        where: { userId }
      }),
      db.achievement.findMany({
        where: { userId }
      }),
      db.milestone.findMany({
        where: { userId }
      }),
      db.userChallenge.findMany({
        where: { userId },
        include: {
          challenge: true
        }
      })
    ])

    // Format the data for export
    const exportData = {
      debts: debts.map(debt => ({
        id: debt.id,
        name: debt.name,
        initialAmount: debt.initialAmount,
        currentBalance: debt.currentBalance,
        interestRate: debt.interestRate,
        minimumPayment: debt.minimumPayment,
        dueDate: debt.dueDate,
        status: debt.status,
        createdAt: debt.createdAt,
        updatedAt: debt.updatedAt,
        payments: debt.payments.map(payment => ({
          id: payment.id,
          amount: payment.amount,
          paymentDate: payment.paymentDate,
          notes: payment.notes
        }))
      })),
      budgets: budgets.map(budget => ({
        id: budget.id,
        category: budget.category,
        amount: budget.amount,
        spent: budget.spent,
        period: budget.period,
        createdAt: budget.createdAt,
        updatedAt: budget.updatedAt
      })),
      payments: payments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        debtId: payment.debtId,
        notes: payment.notes,
        createdAt: payment.createdAt
      })),
      achievements: achievements.map(achievement => ({
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        category: achievement.category,
        unlockedAt: achievement.unlockedAt,
        icon: achievement.icon
      })),
      milestones: milestones.map(milestone => ({
        id: milestone.id,
        title: milestone.title,
        description: milestone.description,
        targetAmount: milestone.targetAmount,
        currentAmount: milestone.currentAmount,
        targetDate: milestone.targetDate,
        status: milestone.status,
        createdAt: milestone.createdAt,
        completedAt: milestone.completedAt
      })),
      challenges: challenges.map(userChallenge => ({
        id: userChallenge.id,
        challengeId: userChallenge.challengeId,
        title: userChallenge.challenge.title,
        description: userChallenge.challenge.description,
        type: userChallenge.challenge.type,
        difficulty: userChallenge.challenge.difficulty,
        startDate: userChallenge.startDate,
        endDate: userChallenge.endDate,
        progress: userChallenge.progress,
        status: userChallenge.status,
        completedAt: userChallenge.completedAt
      })),
      exportDate: new Date().toISOString(),
      version: '1.0'
    }

    return NextResponse.json(exportData)
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 })
  }
}