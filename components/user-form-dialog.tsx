'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUser, updateUser } from '@/app/settings/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

interface User {
  id: string
  name: string
  email: string
  departmentId: string
  active: boolean
}

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User
  departments: Array<{ id: string; name: string }>
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  departments
}: UserFormDialogProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEdit = !!user

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    setError(null)

    try {
      if (isEdit) {
        await updateUser(user.id, formData)
      } else {
        await createUser(formData)
      }
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? '编辑用户' : '创建用户'}</DialogTitle>
          <DialogDescription>
            {isEdit ? '更新用户信息' : '填写用户信息以创建新用户'}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          {/* 姓名 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              姓名 *
            </label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={user?.name}
              placeholder="输入姓名"
              disabled={isSubmitting}
            />
          </div>

          {/* 邮箱 */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              邮箱 *
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={user?.email}
              placeholder="输入邮箱"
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
              defaultValue={user?.departmentId}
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

          {/* 激活状态（仅编辑时显示） */}
          {isEdit && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                name="active"
                defaultChecked={user?.active}
                disabled={isSubmitting}
                className="w-4 h-4"
              />
              <label htmlFor="active" className="text-sm font-medium">
                激活状态
              </label>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '保存中...' : isEdit ? '更新' : '创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
