import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'

interface ImportData {
  debts?: any[]
  budgets?: any[]
  payments?: any[]
  achievements?: any[]
  milestones?: any[]
  challenges?: any[]
  exportDate?: string
  version?: string
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id
    const data: ImportData = await request.json()

    const results = {
      debts: { imported: 0, skipped: 0, errors: 0 },
      budgets: { imported: 0, skipped: 0, errors: 0 },
      payments: { imported: 0, skipped: 0, errors: 0 },
      achievements: { imported: 0, skipped: 0, errors: 0 },
      milestones: { imported: 0, skipped: 0, errors: 0 },
      challenges: { imported: 0, skipped: 0, errors: 0 }
    }

    // Import debts
    if (data.debts && Array.isArray(data.debts)) {
      for (const debtData of data.debts) {
        try {
          // Check if debt already exists
          const existingDebt = await db.debt.findFirst({
            where: { 
              userId, 
              OR: [
                { id: debtData.id },
                { name: debtData.name }
              ]
            }
          })

          if (existingDebt) {
            results.debts.skipped++
            continue
          }

          // Create new debt
          await db.debt.create({
            data: {
              id: debtData.id,
              userId,
              name: debtData.name,
              initialAmount: parseFloat(debtData.initialAmount),
              currentBalance: parseFloat(debtData.currentBalance),
              interestRate: parseFloat(debtData.interestRate),
              minimumPayment: parseFloat(debtData.minimumPayment),
              dueDate: debtData.dueDate,
              status: debtData.status || 'active',
              createdAt: new Date(debtData.createdAt),
              updatedAt: new Date(debtData.updatedAt)
            }
          })

          results.debts.imported++
        } catch (error) {
          console.error('Debt import error:', error)
          results.debts.errors++
        }
      }
    }

    // Import budgets
    if (data.budgets && Array.isArray(data.budgets)) {
      for (const budgetData of data.budgets) {
        try {
          const existingBudget = await db.budget.findFirst({
            where: { 
              userId, 
              OR: [
                { id: budgetData.id },
                { category: budgetData.category }
              ]
            }
          })

          if (existingBudget) {
            results.budgets.skipped++
            continue
          }

          await db.budget.create({
            data: {
              id: budgetData.id,
              userId,
              category: budgetData.category,
              amount: parseFloat(budgetData.amount),
              spent: parseFloat(budgetData.spent || 0),
              period: budgetData.period,
              createdAt: new Date(budgetData.createdAt),
              updatedAt: new Date(budgetData.updatedAt)
            }
          })

          results.budgets.imported++
        } catch (error) {
          console.error('Budget import error:', error)
          results.budgets.errors++
        }
      }
    }

    // Import payments
    if (data.payments && Array.isArray(data.payments)) {
      for (const paymentData of data.payments) {
        try {
          // Check if payment already exists
          const existingPayment = await db.payment.findFirst({
            where: { 
              userId, 
              OR: [
                { id: paymentData.id },
                { 
                  debtId: paymentData.debtId,
                  paymentDate: new Date(paymentData.paymentDate),
                  amount: parseFloat(paymentData.amount)
                }
              ]
            }
          })

          if (existingPayment) {
            results.payments.skipped++
            continue
          }

          // Verify debt exists
          const debtExists = await db.debt.findFirst({
            where: { userId, id: paymentData.debtId }
          })

          if (!debtExists) {
            results.payments.skipped++
            continue
          }

          await db.payment.create({
            data: {
              id: paymentData.id,
              userId,
              debtId: paymentData.debtId,
              amount: parseFloat(paymentData.amount),
              paymentDate: new Date(paymentData.paymentDate),
              notes: paymentData.notes || '',
              createdAt: new Date(paymentData.createdAt)
            }
          })

          results.payments.imported++
        } catch (error) {
          console.error('Payment import error:', error)
          results.payments.errors++
        }
      }
    }

    // Import achievements
    if (data.achievements && Array.isArray(data.achievements)) {
      for (const achievementData of data.achievements) {
        try {
          const existingAchievement = await db.achievement.findFirst({
            where: { 
              userId, 
              OR: [
                { id: achievementData.id },
                { title: achievementData.title }
              ]
            }
          })

          if (existingAchievement) {
            results.achievements.skipped++
            continue
          }

          await db.achievement.create({
            data: {
              id: achievementData.id,
              userId,
              title: achievementData.title,
              description: achievementData.description,
              category: achievementData.category,
              unlockedAt: new Date(achievementData.unlockedAt),
              icon: achievementData.icon || 'trophy'
            }
          })

          results.achievements.imported++
        } catch (error) {
          console.error('Achievement import error:', error)
          results.achievements.errors++
        }
      }
    }

    // Import milestones
    if (data.milestones && Array.isArray(data.milestones)) {
      for (const milestoneData of data.milestones) {
        try {
          const existingMilestone = await db.milestone.findFirst({
            where: { 
              userId, 
              OR: [
                { id: milestoneData.id },
                { title: milestoneData.title }
              ]
            }
          })

          if (existingMilestone) {
            results.milestones.skipped++
            continue
          }

          await db.milestone.create({
            data: {
              id: milestoneData.id,
              userId,
              title: milestoneData.title,
              description: milestoneData.description,
              targetAmount: parseFloat(milestoneData.targetAmount),
              currentAmount: parseFloat(milestoneData.currentAmount || 0),
              targetDate: milestoneData.targetDate ? new Date(milestoneData.targetDate) : null,
              status: milestoneData.status || 'active',
              createdAt: new Date(milestoneData.createdAt),
              completedAt: milestoneData.completedAt ? new Date(milestoneData.completedAt) : null
            }
          })

          results.milestones.imported++
        } catch (error) {
          console.error('Milestone import error:', error)
          results.milestones.errors++
        }
      }
    }

    // Import challenges
    if (data.challenges && Array.isArray(data.challenges)) {
      for (const challengeData of data.challenges) {
        try {
          // Check if user challenge already exists
          const existingUserChallenge = await db.userChallenge.findFirst({
            where: { 
              userId, 
              OR: [
                { id: challengeData.id },
                { 
                  challengeId: challengeData.challengeId,
                  startDate: new Date(challengeData.startDate)
                }
              ]
            }
          })

          if (existingUserChallenge) {
            results.challenges.skipped++
            continue
          }

          await db.userChallenge.create({
            data: {
              id: challengeData.id,
              userId,
              challengeId: challengeData.challengeId,
              startDate: new Date(challengeData.startDate),
              endDate: challengeData.endDate ? new Date(challengeData.endDate) : null,
              progress: parseFloat(challengeData.progress || 0),
              status: challengeData.status || 'active',
              completedAt: challengeData.completedAt ? new Date(challengeData.completedAt) : null
            }
          })

          results.challenges.imported++
        } catch (error) {
          console.error('Challenge import error:', error)
          results.challenges.errors++
        }
      }
    }

    // Generate summary message
    const totalImported = Object.values(results).reduce((sum, result) => sum + result.imported, 0)
    const totalSkipped = Object.values(results).reduce((sum, result) => sum + result.skipped, 0)
    const totalErrors = Object.values(results).reduce((sum, result) => sum + result.errors, 0)

    const message = `Import completed: ${totalImported} items imported, ${totalSkipped} skipped, ${totalErrors} errors`

    return NextResponse.json({
      message,
      results,
      summary: {
        totalImported,
        totalSkipped,
        totalErrors
      }
    })

  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json({ error: 'Failed to import data' }, { status: 500 })
  }
}