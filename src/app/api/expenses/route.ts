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
    const budgetId = searchParams.get('budgetId')

    const expenses = await db.expense.findMany({
      where: {
        userId: session.user.id,
        ...(budgetId && { budgetId })
      },
      include: {
        budget: true
      },
      orderBy: {
        date: 'desc'
      }
    })

    return NextResponse.json(expenses)
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { description, amount, budgetId, date } = await request.json()

    if (!description || !amount || !budgetId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify budget belongs to user
    const budget = await db.budget.findFirst({
      where: {
        id: budgetId,
        userId: session.user.id
      }
    })

    if (!budget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 })
    }

    const expense = await db.expense.create({
      data: {
        userId: session.user.id,
        description,
        amount: parseFloat(amount),
        budgetId,
        date: date ? new Date(date) : new Date()
      }
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    console.error('Error creating expense:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}