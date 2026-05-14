import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { UserList } from '@/components/user-list'

async function getUsers() {
  return await prisma.user.findMany({
    include: {
      department: true,
      _count: {
        select: {
          tasks: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })
}

async function getDepartments() {
  return await prisma.department.findMany({
    orderBy: { name: 'asc' }
  })
}

export default async function UsersPage() {
  const [users, departments] = await Promise.all([
    getUsers(),
    getDepartments()
  ])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">用户管理</h1>
        <p className="text-gray-600 mt-2">管理系统用户和权限</p>
      </div>

      <Suspense fallback={<div className="text-center py-12">加载中...</div>}>
        <UserList users={users} departments={departments} />
      </Suspense>
    </div>
  )
}
