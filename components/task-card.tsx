'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TaskWithRelations } from '@/types'
import { formatDate, getDaysRemaining, isOverdue } from '@/lib/utils'
import { TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { Calendar, User } from 'lucide-react'
import { updateTaskStatus, updateTaskPriority, deleteTask } from '@/app/tasks/actions'

interface TaskCardProps {
  task: TaskWithRelations
}

export function TaskCard({ task }: TaskCardProps) {
  const statusInfo = TASK_STATUSES.find(s => s.value === task.status)
  const priorityInfo = PRIORITIES.find(p => p.value === task.priority)
  const daysRemaining = getDaysRemaining(task.dueDate)
  const overdue = isOverdue(task.dueDate)

  const handleStatusChange = (newStatus: string) => {
    updateTaskStatus(task.id, newStatus)
  }

  const handlePriorityChange = (newPriority: string) => {
    updateTaskPriority(task.id, newPriority)
  }

  const handleDelete = () => {
    if (confirm('确定要删除这个任务吗？')) {
      deleteTask(task.id)
    }
  }

  return (
    <Link href={`/tasks/${task.id}`}>
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-lg text-gray-900 flex-1">{task.title}</h3>
          <div className="flex gap-2 ml-2">
            <Badge className={statusInfo?.color}>{statusInfo?.label}</Badge>
            <div className={`w-3 h-3 rounded-full ${priorityInfo?.color}`} title={priorityInfo?.label} />
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{task.assignee?.name || '未分配'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span className={overdue ? 'text-red-600 font-semibold' : ''}>
              {daysRemaining !== null
                ? (overdue ? `已逾期 ${Math.abs(daysRemaining)} 天` : `剩 ${daysRemaining} 天`)
                : '无截止日期'}
            </span>
          </div>
          <span className="text-xs">{task.department.name}</span>
        </div>

        {task.nextSteps.length > 0 && (
          <div className="border-t pt-3 mt-3">
            <p className="text-xs text-gray-500 mb-2">
              下一步: {task.nextSteps.filter(s => !s.completed).length} / {task.nextSteps.length}
            </p>
            <div className="space-y-1">
              {task.nextSteps.slice(0, 2).map((step) => (
                <div key={step.id} className="text-xs flex items-center gap-2">
                  <span className={step.completed ? 'text-green-600' : 'text-gray-400'}>
                    {step.completed ? '✓' : '○'}
                  </span>
                  <span className={step.completed ? 'line-through text-gray-400' : ''}>
                    {step.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Link>
  )
}
