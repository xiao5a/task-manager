'use client'

import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TaskWithRelations } from '@/types'
import { formatRelativeTime } from '@/lib/utils'
import { TASK_STATUSES } from '@/lib/constants'
import { Clock } from 'lucide-react'
import { differenceInDays } from 'date-fns'

interface StaleTasksProps {
  tasks: TaskWithRelations[]
}

export function StaleTasks({ tasks }: StaleTasksProps) {
  const staleTasks = tasks
    .filter(
      (task) =>
        task.status !== 'COMPLETED' &&
        task.status !== 'CANCELLED' &&
        differenceInDays(new Date(), new Date(task.updatedAt)) > 7
    )
    .sort((a, b) => {
      return (
        new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      )
    })
    .slice(0, 5)

  if (staleTasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            长期未更新
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            所有任务都保持最新状态
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-yellow-500" />
          长期未更新
          <Badge variant="secondary" className="ml-2">
            {staleTasks.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {staleTasks.map((task) => {
            const statusInfo = TASK_STATUSES.find((s) => s.value === task.status)
            const daysSinceUpdate = differenceInDays(
              new Date(),
              new Date(task.updatedAt)
            )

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
                      <span className="text-xs text-muted-foreground">
                        {task.department.name}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-yellow-600">
                      {daysSinceUpdate} 天未更新
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(task.updatedAt)}
                    </p>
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
