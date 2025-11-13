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

    const { name, type, currentBalance, interestRate, minimumPayment, dueDate, status } = await request.json()

    const debt = await db.debt.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!debt) {
      return NextResponse.json({ error: 'Debt not found' }, { status: 404 })
    }

    const updatedDebt = await db.debt.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(currentBalance !== undefined && { currentBalance: parseFloat(currentBalance) }),
        ...(interestRate !== undefined && { interestRate: parseFloat(interestRate) }),
        ...(minimumPayment !== undefined && { minimumPayment: parseFloat(minimumPayment) }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(status && { status })
      }
    })

    return NextResponse.json(updatedDebt)
  } catch (error) {
    console.error('Error updating debt:', error)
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

    const debt = await db.debt.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!debt) {
      return NextResponse.json({ error: 'Debt not found' }, { status: 404 })
    }

    await db.debt.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Debt deleted successfully' })
  } catch (error) {
    console.error('Error deleting debt:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}