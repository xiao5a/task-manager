'use client'

import { useState } from 'react'
import { UserWithRelations } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { UserFormDialog } from '@/components/user-form-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { deleteUser, activateUser, deactivateUser } from '@/app/settings/actions'
import { MoreVertical, Edit, Trash2, Power, UserPlus } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface UserListProps {
  users: UserWithRelations[]
  departments: Array<{ id: string; name: string }>
}

export function UserList({ users, departments }: UserListProps) {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserWithRelations | undefined>(undefined)

  const handleEdit = (user: UserWithRelations) => {
    setSelectedUser(user)
    setDialogOpen(true)
  }

  const handleCreate = () => {
    setSelectedUser(undefined)
    setDialogOpen(true)
  }

  const handleDelete = async (user: UserWithRelations) => {
    if (user._count.tasks > 0) {
      if (!confirm(`该用户有 ${user._count.tasks} 个分配的任务。确定要删除吗？任务将变为未分配状态。`)) {
        return
      }
    } else {
      if (!confirm(`确定要删除用户 "${user.name}" 吗？`)) {
        return
      }
    }

    try {
      await deleteUser(user.id)
      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : '删除失败')
    }
  }

  const handleToggleActive = async (user: UserWithRelations) => {
    const action = user.active ? '停用' : '激活'
    if (!confirm(`确定要${action}用户 "${user.name}" 吗？`)) {
      return
    }

    try {
      if (user.active) {
        await deactivateUser(user.id)
      } else {
        await activateUser(user.id)
      }
      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失败')
    }
  }

  return (
    <>
      <div className="mb-6 flex justify-end">
        <Button onClick={handleCreate}>
          <UserPlus className="w-4 h-4 mr-2" />
          添加用户
        </Button>
      </div>

      <div className="space-y-4">
        {users.length === 0 ? (
          <Card className="p-8 text-center text-gray-500">
            暂无用户
          </Card>
        ) : (
          users.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">
                      {user.name}
                    </h3>
                    <Badge variant={user.active ? 'default' : 'secondary'}>
                      {user.active ? '激活' : '停用'}
                    </Badge>
                  </div>

                  <div className="space-y-1 text-sm text-gray-600">
                    <div>邮箱: {user.email}</div>
                    <div>部门: {user.department.name}</div>
                    <div>分配任务数: {user._count.tasks}</div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(user)}>
                      <Edit className="w-4 h-4 mr-2" />
                      编辑
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleToggleActive(user)}>
                      <Power className="w-4 h-4 mr-2" />
                      {user.active ? '停用' : '激活'}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(user)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      删除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))
        )}
      </div>

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={selectedUser}
        departments={departments}
      />
    </>
  )
}
