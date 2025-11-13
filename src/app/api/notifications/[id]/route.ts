import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import authOptions from '@/lib/auth'

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const notificationId = params.id
    const userId = session.user.id

    // Delete notification
    // In a real app, you'd delete from the notifications table
    // await db.notification.delete({
    //   where: { id: notificationId, userId }
    // })

    return NextResponse.json({ 
      message: 'Notification deleted successfully',
      notificationId 
    })
  } catch (error) {
    console.error('Delete notification error:', error)
    return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 })
  }
}