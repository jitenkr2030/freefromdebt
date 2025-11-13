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

    const budgets = await db.budget.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        expenses: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate spent amount for each budget
    const budgetsWithSpent = budgets.map(budget => {
      const spent = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0)
      return {
        ...budget,
        spent,
        remaining: budget.amount - spent,
        percentage: (spent / budget.amount) * 100
      }
    })

    return NextResponse.json(budgetsWithSpent)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, category, amount, period } = await request.json()

    if (!name || !category || !amount || !period) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const budget = await db.budget.create({
      data: {
        userId: session.user.id,
        name,
        category,
        amount: parseFloat(amount),
        period,
        status: 'active'
      }
    })

    return NextResponse.json(budget, { status: 201 })
  } catch (error) {
    console.error('Error creating budget:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}