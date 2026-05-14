'use client'

import { useState } from 'react'
import { createDepartment, updateDepartment } from '@/app/settings/actions'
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
import { Plus, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface DepartmentFormDialogProps {
  department?: {
    id: string
    name: string
  }
  trigger?: React.ReactElement
}

export function DepartmentFormDialog({ department, trigger }: DepartmentFormDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEdit = !!department

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    setError(null)

    try {
      if (isEdit) {
        await updateDepartment(department.id, formData)
      } else {
        await createDepartment(formData)
      }
      setOpen(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : `${isEdit ? '更新' : '创建'}部门失败`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            添加部门
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? '编辑部门' : '添加部门'}</DialogTitle>
          <DialogDescription>
            {isEdit ? '修改部门名称。' : '创建一个新的部门。'}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          {/* 部门名称 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              部门名称 *
            </label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={department?.name || ''}
              placeholder="输入部门名称"
              disabled={isSubmitting}
            />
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
              {isSubmitting ? '提交中...' : isEdit ? '更新' : '创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
