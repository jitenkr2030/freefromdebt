'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bell, CheckCircle, AlertTriangle, Info, X, Clock, Settings } from 'lucide-react'
import { toast } from 'sonner'

interface Notification {
  id: string
  type: 'payment_reminder' | 'goal_alert' | 'challenge_update' | 'system' | 'achievement'
  title: string
  message: string
  timestamp: string
  read: boolean
  action?: {
    label: string
    url: string
  }
  priority: 'low' | 'medium' | 'high'
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    fetchNotifications()
    // Set up real-time notifications via WebSocket if available
    setupRealTimeNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications')
      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
        setUnreadCount(data.filter((n: Notification) => !n.read).length)
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const setupRealTimeNotifications = () => {
    // This would connect to WebSocket for real-time updates
    // For now, we'll simulate with setInterval
    const interval = setInterval(() => {
      // Check for new notifications
      checkNewNotifications()
    }, 30000) // Check every 30 seconds

    return () => clearInterval(interval)
  }

  const checkNewNotifications = async () => {
    try {
      const response = await fetch('/api/notifications?unread_only=true')
      if (response.ok) {
        const data = await response.json()
        const newCount = data.length
        if (newCount > unreadCount) {
          setUnreadCount(newCount)
          // Show toast for new notifications
          toast.info(`You have ${newCount - unreadCount} new notification${newCount - unreadCount > 1 ? 's' : ''}`)
        }
      }
    } catch (error) {
      console.error('Failed to check new notifications:', error)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST'
      })
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        )
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
        setUnreadCount(0)
        toast.success('All notifications marked as read')
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId))
        const deleted = notifications.find(n => n.id === notificationId)
        if (deleted && !deleted.read) {
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      }
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'payment_reminder':
        return <Clock className="h-4 w-4 text-blue-500" />
      case 'goal_alert':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'challenge_update':
        return <Info className="h-4 w-4 text-purple-500" />
      case 'achievement':
        return <CheckCircle className="h-4 w-4 text-yellow-500" />
      case 'system':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const unreadNotifications = notifications.filter(n => !n.read)
  const readNotifications = notifications.filter(n => n.read)

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Notifications</h2>
          <div className="animate-pulse">
            <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">Notifications</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <Bell className="h-3 w-3" />
              {unreadCount} unread
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all as read
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <a href="/settings">
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </a>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread ({unreadCount})
          </TabsTrigger>
          <TabsTrigger value="payment">
            Payment Reminders
          </TabsTrigger>
          <TabsTrigger value="goals">
            Goal Alerts
          </TabsTrigger>
          <TabsTrigger value="challenges">
            Challenges
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <NotificationList 
            notifications={notifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            getNotificationIcon={getNotificationIcon}
            getPriorityColor={getPriorityColor}
          />
        </TabsContent>

        <TabsContent value="unread">
          <NotificationList 
            notifications={unreadNotifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            getNotificationIcon={getNotificationIcon}
            getPriorityColor={getPriorityColor}
          />
        </TabsContent>

        <TabsContent value="payment">
          <NotificationList 
            notifications={notifications.filter(n => n.type === 'payment_reminder')}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            getNotificationIcon={getNotificationIcon}
            getPriorityColor={getPriorityColor}
          />
        </TabsContent>

        <TabsContent value="goals">
          <NotificationList 
            notifications={notifications.filter(n => n.type === 'goal_alert')}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            getNotificationIcon={getNotificationIcon}
            getPriorityColor={getPriorityColor}
          />
        </TabsContent>

        <TabsContent value="challenges">
          <NotificationList 
            notifications={notifications.filter(n => n.type === 'challenge_update')}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            getNotificationIcon={getNotificationIcon}
            getPriorityColor={getPriorityColor}
          />
        </TabsContent>
      </Tabs>

      {notifications.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500 text-center">
              You're all caught up! We'll notify you when there's something important.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface NotificationListProps {
  notifications: Notification[]
  onMarkAsRead: (id: string) => void
  onDelete: (id: string) => void
  getNotificationIcon: (type: Notification['type']) => React.ReactNode
  getPriorityColor: (priority: Notification['priority']) => string
}

function NotificationList({ 
  notifications, 
  onMarkAsRead, 
  onDelete, 
  getNotificationIcon, 
  getPriorityColor 
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Bell className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
          <p className="text-gray-500 text-center">
            No notifications in this category.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <Card key={notification.id} className={`transition-all duration-200 ${!notification.read ? 'border-l-4 border-l-blue-500' : ''}`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div className="flex-shrink-0 mt-1">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-medium ${!notification.read ? 'font-semibold' : ''}`}>
                      {notification.title}
                    </h4>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getPriorityColor(notification.priority)}`}
                    >
                      {notification.priority}
                    </Badge>
                    {!notification.read && (
                      <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{new Date(notification.timestamp).toLocaleString()}</span>
                    {notification.action && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="h-auto p-0 text-xs"
                        onClick={() => window.location.href = notification.action!.url}
                      >
                        {notification.action.label}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {!notification.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMarkAsRead(notification.id)}
                    className="h-8 w-8 p-0"
                  >
                    <CheckCircle className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(notification.id)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}