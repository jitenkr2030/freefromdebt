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
    const debtId = searchParams.get('debtId')

    const payments = await db.payment.findMany({
      where: {
        userId: session.user.id,
        ...(debtId && { debtId })
      },
      include: {
        debt: true
      },
      orderBy: {
        date: 'desc'
      }
    })

    return NextResponse.json(payments)
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount, debtId, date, notes } = await request.json()

    if (!amount || !debtId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify debt belongs to user
    const debt = await db.debt.findFirst({
      where: {
        id: debtId,
        userId: session.user.id
      }
    })

    if (!debt) {
      return NextResponse.json({ error: 'Debt not found' }, { status: 404 })
    }

    const payment = await db.payment.create({
      data: {
        userId: session.user.id,
        amount: parseFloat(amount),
        debtId,
        date: date ? new Date(date) : new Date(),
        notes: notes || null
      }
    })

    // Update debt balance
    await db.debt.update({
      where: { id: debtId },
      data: {
        currentBalance: debt.currentBalance - parseFloat(amount)
      }
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}