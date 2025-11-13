import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { type, context } = await request.json()

    if (!type) {
      return NextResponse.json({ error: 'Missing advice type' }, { status: 400 })
    }

    // Get user data for context
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        debts: true,
        budgets: {
          include: {
            expenses: true
          }
        },
        userSettings: true,
        payments: {
          orderBy: { date: 'desc' },
          take: 10
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const zai = await ZAI.create()

    let prompt = ''
    let response = ''

    switch (type) {
      case 'debt_strategy':
        prompt = `As a financial advisor, analyze this user's debt situation and provide personalized advice:
        
        User Debts:
        ${user.debts.map(debt => `
        - ${debt.name}: $${debt.currentBalance.toFixed(2)} at ${debt.interestRate}% interest, minimum payment $${debt.minimumPayment.toFixed(2)}
        `).join('')}
        
        Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        Current Strategy: ${user.userSettings?.debtStrategy || 'snowball'}
        
        Provide specific recommendations for debt payoff strategy, payment allocation, and timeline optimization.`
        break

      case 'budget_optimization':
        prompt = `As a financial advisor, analyze this user's budget situation and provide optimization advice:
        
        User Budgets:
        ${user.budgets.map(budget => {
          const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
          return `
        - ${budget.name} (${budget.category}): Budgeted $${budget.amount.toFixed(2)}, Spent $${spent.toFixed(2)}, Remaining $${(budget.amount - spent).toFixed(2)}
          `
        }).join('')}
        
        Provide specific recommendations for budget optimization, spending reduction, and savings opportunities.`
        break

      case 'payment_allocation':
        prompt = `As a financial advisor, analyze this user's debt and budget situation to provide optimal payment allocation advice:
        
        User Debts:
        ${user.debts.map(debt => `
        - ${debt.name}: $${debt.currentBalance.toFixed(2)} at ${debt.interestRate}% interest, minimum payment $${debt.minimumPayment.toFixed(2)}
        `).join('')}
        
        User Budgets:
        ${user.budgets.map(budget => {
          const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
          return `
        - ${budget.name}: $${budget.amount.toFixed(2)} budgeted, $${spent.toFixed(2)} spent
          `
        }).join('')}
        
        Available for debt payments: ${context?.availableAmount || 'Calculate based on budget surplus'}
        
        Provide specific payment allocation recommendations to maximize debt payoff efficiency.`
        break

      case 'savings_goals':
        prompt = `As a financial advisor, analyze this user's financial situation to provide savings goals advice:
        
        User's Financial Overview:
        - Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        - Monthly Debt Payments: $${user.debts.reduce((sum, debt) => sum + debt.minimumPayment, 0).toFixed(2)}
        - Recent Payments: ${user.payments.length} payments in the last 30 days
        
        User Budgets:
        ${user.budgets.map(budget => {
          const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
          return `
        - ${budget.name}: $${budget.amount.toFixed(2)} budgeted, $${spent.toFixed(2)} spent
          `
        }).join('')}
        
        Provide specific recommendations for savings goals, emergency fund building, and short-term vs long-term savings strategies.`
        break

      case 'investment_advice':
        prompt = `As a financial advisor, provide investment advice based on this user's financial situation:
        
        User's Financial Overview:
        - Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        - Monthly Debt Payments: $${user.debts.reduce((sum, debt) => sum + debt.minimumPayment, 0).toFixed(2)}
        
        User Budgets:
        ${user.budgets.map(budget => {
          const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
          const surplus = budget.amount - spent
          return `
        - ${budget.name}: $${budget.amount.toFixed(2)} budgeted, $${spent.toFixed(2)} spent, $${surplus.toFixed(2)} surplus
          `
        }).join('')}
        
        Provide general investment advice suitable for someone with this debt and budget situation. Focus on debt payoff vs investing balance, risk tolerance considerations, and basic investment principles.`
        break

      case 'retirement_planning':
        prompt = `As a financial advisor, provide retirement planning advice based on this user's financial situation:
        
        User's Financial Overview:
        - Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        - Monthly Debt Payments: $${user.debts.reduce((sum, debt) => sum + debt.minimumPayment, 0).toFixed(2)}
        
        User Budgets:
        ${user.budgets.map(budget => {
          const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
          const surplus = budget.amount - spent
          return `
        - ${budget.name}: $${budget.amount.toFixed(2)} budgeted, $${spent.toFixed(2)} spent, $${surplus.toFixed(2)} surplus
          `
        }).join('')}
        
        Provide retirement planning advice including recommended savings rates, retirement account types, and strategies for balancing current debt payoff with retirement savings.`
        break

      case 'credit_score':
        prompt = `As a financial advisor, provide credit score improvement advice based on this user's financial situation:
        
        User's Financial Overview:
        - Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        - Number of Debts: ${user.debts.length}
        - Recent Payment Activity: ${user.payments.length} payments in the last 30 days
        
        User Debts:
        ${user.debts.map(debt => `
        - ${debt.name}: $${debt.currentBalance.toFixed(2)} at ${debt.interestRate}% interest
        `).join('')}
        
        Provide specific advice for improving credit score, including payment strategies, debt utilization recommendations, and credit-building habits.`
        break

      case 'custom':
        if (!context?.customQuestion) {
          return NextResponse.json({ error: 'Custom question is required' }, { status: 400 })
        }
        prompt = `As a financial advisor, answer this user's specific financial question:
        
        User's Financial Context:
        - Total Debt: $${user.debts.reduce((sum, debt) => sum + debt.currentBalance, 0).toFixed(2)}
        - Monthly Debt Payments: $${user.debts.reduce((sum, debt) => sum + debt.minimumPayment, 0).toFixed(2)}
        - Number of Active Budgets: ${user.budgets.length}
        
        User's Question: ${context.customQuestion}
        
        Provide personalized, actionable advice based on the user's specific question and financial situation.`
        break

      default:
        return NextResponse.json({ error: 'Invalid advice type' }, { status: 400 })
    }

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a professional financial advisor specializing in debt management and budget optimization. Provide practical, actionable advice based on the user\'s specific financial situation.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    response = completion.choices[0]?.message?.content || 'Unable to generate advice at this time.'

    // Save the advice to database
    await db.aiAdvice.create({
      data: {
        userId: session.user.id,
        type,
        advice: response,
        context: JSON.stringify(context || {})
      }
    })

    return NextResponse.json({ advice: response })
  } catch (error) {
    console.error('Error generating AI advice:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}