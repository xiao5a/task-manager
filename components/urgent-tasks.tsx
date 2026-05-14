'use client'

import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TaskWithRelations } from '@/types'
import { formatDate, getDaysRemaining, isOverdue } from '@/lib/utils'
import { TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { AlertCircle, Calendar } from 'lucide-react'

interface UrgentTasksProps {
  tasks: TaskWithRelations[]
}

export function UrgentTasks({ tasks }: UrgentTasksProps) {
  const urgentTasks = tasks
    .filter(
      task =>
        (task.priority === 'URGENT' || task.priority === 'HIGH') &&
        task.status !== 'COMPLETED' &&
        task.status !== 'CANCELLED'
    )
    .sort((a, b) => {
      const priorityOrder: Record<string, number> = { URGENT: 0, HIGH: 1 }
      return (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2)
    })
    .slice(0, 5)

  if (urgentTasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            紧急任务
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            暂无紧急任务
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-orange-500" />
          紧急任务
          <Badge variant="secondary" className="ml-2">
            {urgentTasks.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {urgentTasks.map((task) => {
            const statusInfo = TASK_STATUSES.find((s) => s.value === task.status)
            const priorityInfo = PRIORITIES.find((p) => p.value === task.priority)
            const daysRemaining = getDaysRemaining(task.dueDate)
            const overdue = isOverdue(task.dueDate)

            return (
              <Link
                key={task.id}
                href={`/tasks/${task.id}`}
                className="block hover:bg-muted/50 rounded-lg p-3 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{task.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={statusInfo?.color} variant="secondary">
                        {statusInfo?.label}
                      </Badge>
                      <div
                        className={`w-2 h-2 rounded-full ${priorityInfo?.color}`}
                        title={priorityInfo?.label}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span className={overdue ? 'text-red-600 font-semibold' : ''}>
                      {daysRemaining !== null
                        ? overdue
                          ? `逾期 ${Math.abs(daysRemaining)}天`
                          : `${daysRemaining}天`
                        : '无截止'}
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
