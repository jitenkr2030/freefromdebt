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

    const debts = await db.debt.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(debts)
  } catch (error) {
    console.error('Error fetching debts:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, type, initialAmount, currentBalance, interestRate, minimumPayment, dueDate } = await request.json()

    if (!name || !type || !initialAmount || !currentBalance || !interestRate || !minimumPayment) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const debt = await db.debt.create({
      data: {
        userId: session.user.id,
        name,
        type,
        initialAmount: parseFloat(initialAmount),
        currentBalance: parseFloat(currentBalance),
        interestRate: parseFloat(interestRate),
        minimumPayment: parseFloat(minimumPayment),
        dueDate: dueDate ? new Date(dueDate) : null,
        status: 'active'
      }
    })

    return NextResponse.json(debt, { status: 201 })
  } catch (error) {
    console.error('Error creating debt:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}