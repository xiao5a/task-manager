'use client'

import { useState } from 'react'
import { deleteDepartment } from '@/app/settings/actions'
import { DepartmentFormDialog } from '@/components/department-form-dialog'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Pencil, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Department {
  id: string
  name: string
  _count: {
    tasks: number
    users: number
  }
}

interface DepartmentListProps {
  departments: Department[]
}

export function DepartmentList({ departments }: DepartmentListProps) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete(departmentId: string) {
    setDeletingId(departmentId)
    setError(null)

    try {
      await deleteDepartment(departmentId)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除部门失败')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                部门名称
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                任务数量
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                用户数量
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {departments.map((department) => (
              <tr key={department.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {department.name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {department._count.tasks}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {department._count.users}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    {/* 编辑按钮 */}
                    <DepartmentFormDialog
                      department={department}
                      trigger={
                        <Button variant="ghost" size="sm">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      }
                    />

                    {/* 删除按钮 */}
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            disabled={deletingId === department.id}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        }
                      />
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>确认删除部门</AlertDialogTitle>
                          <AlertDialogDescription>
                            确定要删除部门"{department.name}"吗？
                            {department._count.tasks > 0 && (
                              <span className="block mt-2 text-red-600 font-medium">
                                该部门有 {department._count.tasks} 个任务，无法删除。
                              </span>
                            )}
                            {department._count.users > 0 && (
                              <span className="block mt-2 text-red-600 font-medium">
                                该部门有 {department._count.users} 个用户，无法删除。
                              </span>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          {(department._count.tasks > 0 || department._count.users > 0) ? (
                            <AlertDialogAction disabled className="bg-gray-300">
                              无法删除
                            </AlertDialogAction>
                          ) : (
                            <AlertDialogAction
                              onClick={() => handleDelete(department.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              确认删除
                            </AlertDialogAction>
                          )}
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {departments.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">暂无部门</p>
          </div>
        )}
      </div>
    </div>
  )
}
