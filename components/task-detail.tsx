'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TaskWithRelations } from '@/types'
import { TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { formatDate, getDaysRemaining, isOverdue } from '@/lib/utils'
import { Calendar, User, Building2, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { updateTaskStatus, updateTaskPriority, deleteTask, addComment, updateTaskAssignee } from '@/app/tasks/actions'
import { NextStepsList } from '@/components/next-steps-list'
import { DeliverablesList } from '@/components/deliverables-list'
import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface TaskDetailProps {
  task: TaskWithRelations
  users: Array<{ id: string; name: string; department: { name: string } }>
}

export function TaskDetail({ task, users }: TaskDetailProps) {
  const router = useRouter()
  const [newComment, setNewComment] = useState('')

  const statusInfo = TASK_STATUSES.find(s => s.value === task.status)
  const priorityInfo = PRIORITIES.find(p => p.value === task.priority)
  const daysRemaining = getDaysRemaining(task.dueDate)
  const overdue = isOverdue(task.dueDate)

  const handleStatusChange = (newStatus: string | null) => {
    if (newStatus) {
      updateTaskStatus(task.id, newStatus)
    }
  }

  const handlePriorityChange = (newPriority: string | null) => {
    if (newPriority) {
      updateTaskPriority(task.id, newPriority)
    }
  }

  const handleDelete = () => {
    if (confirm('确定要删除这个任务吗？此操作不可撤销。')) {
      deleteTask(task.id)
      router.push('/tasks')
    }
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    addComment(task.id, newComment)
    setNewComment('')
    window.location.reload()
  }

  const handleAssigneeChange = (newAssigneeId: string | null) => {
    if (newAssigneeId) {
      updateTaskAssignee(task.id, newAssigneeId)
    }
  }

  return (
    <div className="space-y-6">
      {/* 头部导航 */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/tasks')}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          返回列表
        </Button>
      </div>

      {/* 任务基本信息 */}
      <Card className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h1>
            {task.description && (
              <p className="text-gray-600 whitespace-pre-wrap">{task.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Select value={task.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TASK_STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={task.priority} onValueChange={handlePriorityChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((priority) => (
                  <SelectItem key={priority.value} value={priority.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${priority.color}`} />
                      {priority.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">部门:</span>
            <span className="font-medium">{task.department.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">负责人:</span>
            <Select
              value={task.assigneeId || ''}
              onValueChange={handleAssigneeChange}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="未分配" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">未分配</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.department.name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">截止日期:</span>
            <span className={`font-medium ${overdue ? 'text-red-600' : ''}`}>
              {task.dueDate ? formatDate(task.dueDate) : '未设置'}
              {daysRemaining !== null && !overdue && ` (剩 ${daysRemaining} 天)`}
              {daysRemaining !== null && overdue && ` (已逾期 ${Math.abs(daysRemaining)} 天)`}
            </span>
          </div>
        </div>

        {/* 标签 */}
        {task.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {task.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                style={{ borderColor: tag.color || '#ccc' }}
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="mt-6 pt-4 border-t flex gap-2">
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            删除任务
          </Button>
        </div>
      </Card>

      {/* 下一步事项 */}
      <Card className="p-6">
        <NextStepsList taskId={task.id} steps={task.nextSteps} />
      </Card>

      {/* 完成产出 */}
      <Card className="p-6">
        <DeliverablesList taskId={task.id} deliverables={task.deliverables} />
      </Card>

      {/* 评论/备注 */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">备注</h3>

        <div className="space-y-3 mb-4">
          {task.comments.map((comment) => (
            <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">{comment.content}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(comment.createdAt).toLocaleString('zh-CN')}
              </p>
            </div>
          ))}
          {task.comments.length === 0 && (
            <p className="text-sm text-gray-400">暂无备注</p>
          )}
        </div>

        <div className="space-y-2">
          <Textarea
            placeholder="添加备注..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
          />
          <Button onClick={handleAddComment} disabled={!newComment.trim()}>
            添加备注
          </Button>
        </div>
      </Card>
    </div>
  )
}
