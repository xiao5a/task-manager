'use client'

import { useState } from 'react'
import { createTask } from '@/app/tasks/actions'
import { PRIORITIES, REMINDER_OPTIONS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CreateTaskDialogProps {
  departments: Array<{ id: string; name: string }>
  users: Array<{ id: string; name: string; department: { name: string } }>
}

export function CreateTaskDialog({ departments, users }: CreateTaskDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    setError(null)

    try {
      await createTask(formData)
      setOpen(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建任务失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          创建任务
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>创建新任务</DialogTitle>
          <DialogDescription>
            填写任务信息以创建新任务。带 * 的字段为必填项。
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          {/* 标题 */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              标题 *
            </label>
            <Input
              id="title"
              name="title"
              required
              placeholder="输入任务标题"
              disabled={isSubmitting}
            />
          </div>

          {/* 描述 */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              描述
            </label>
            <Textarea
              id="description"
              name="description"
              placeholder="输入任务描述"
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          {/* 部门 */}
          <div>
            <label htmlFor="departmentId" className="block text-sm font-medium mb-2">
              部门 *
            </label>
            <select
              id="departmentId"
              name="departmentId"
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">选择部门</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* 负责人 */}
          <div>
            <label htmlFor="assigneeId" className="block text-sm font-medium mb-2">
              负责人
            </label>
            <select
              id="assigneeId"
              name="assigneeId"
              disabled={isSubmitting}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">未分配</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.department.name})
                </option>
              ))}
            </select>
          </div>

          {/* 截止日期 */}
          <div>
            <label htmlFor="dueDate" className="block text-sm font-medium mb-2">
              截止日期
            </label>
            <Input
              id="dueDate"
              name="dueDate"
              type="date"
              disabled={isSubmitting}
            />
          </div>

          {/* 优先级 */}
          <div>
            <label htmlFor="priority" className="block text-sm font-medium mb-2">
              优先级
            </label>
            <select
              id="priority"
              name="priority"
              disabled={isSubmitting}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {PRIORITIES.map((priority) => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </select>
          </div>

          {/* 提醒 */}
          <div>
            <label htmlFor="reminderDays" className="block text-sm font-medium mb-2">
              提醒设置
            </label>
            <select
              id="reminderDays"
              name="reminderDays"
              disabled={isSubmitting}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">不设置提醒</option>
              {REMINDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '创建中...' : '创建任务'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
