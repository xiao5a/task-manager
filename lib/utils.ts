import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | null): string {
  if (!date) return '未设置'
  return format(date, 'yyyy-MM-dd', { locale: zhCN })
}

export function formatRelativeTime(date: Date | null): string {
  if (!date) return ''
  return formatDistanceToNow(date, { locale: zhCN, addSuffix: true })
}

export function getDaysRemaining(dueDate: Date | null): number | null {
  if (!dueDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  const diff = due.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function isOverdue(dueDate: Date | null): boolean {
  if (!dueDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return dueDate < today
}

export function getDateStatusColor(dueDate: Date | null): string {
  const daysRemaining = getDaysRemaining(dueDate)

  if (daysRemaining === null) return 'text-gray-400'
  if (isOverdue(dueDate)) return 'text-red-600 font-semibold'
  if (daysRemaining <= 2) return 'text-orange-600'
  if (daysRemaining <= 7) return 'text-yellow-600'
  return 'text-gray-600'
}

export function getUserDisplayName(user: { name: string; email?: string | null }): string {
  if (user.name) return user.name
  if (user.email) return user.email.split('@')[0]
  return '未知用户'
}
