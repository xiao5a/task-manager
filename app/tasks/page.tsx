import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { TaskBoard } from '@/components/task-board'
import { TaskFilters } from '@/components/task-filters'
import { CreateTaskDialog } from '@/components/create-task-dialog'
import { FilterParams } from '@/types'

async function getTasks(filters: FilterParams) {
  const where: any = {}

  if (filters.department) {
    where.department = {
      name: filters.department
    }
  }

  if (filters.status) {
    where.status = filters.status
  }

  if (filters.priority) {
    where.priority = filters.priority
  }

  if (filters.assignee) {
    where.assigneeId = filters.assignee
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { description: { contains: filters.search } }
    ]
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      department: true,
      assignee: true,
      nextSteps: {
        orderBy: { order: 'asc' }
      },
      deliverables: true,
      tags: true,
      comments: {
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: [
      { priority: 'desc' },
      { createdAt: 'desc' }
    ]
  })

  return tasks
}

async function getDepartments() {
  return await prisma.department.findMany({
    orderBy: { name: 'asc' }
  })
}

async function getUsers() {
  return await prisma.user.findMany({
    where: {
      active: true
    },
    include: {
      department: true
    },
    orderBy: { name: 'asc' }
  })
}

export default async function TasksPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const filters: FilterParams = {
    department: params.department as string,
    status: params.status as string,
    priority: params.priority as string,
    assignee: params.assignee as string,
    search: params.search as string
  }

  const [tasks, departments, users] = await Promise.all([
    getTasks(filters),
    getDepartments(),
    getUsers()
  ])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">任务看板</h1>
          <p className="text-gray-600 mt-2">管理和跟踪所有任务进度</p>
        </div>
        <CreateTaskDialog departments={departments} users={users} />
      </div>

      <TaskFilters users={users} />

      <Suspense fallback={<div className="text-center py-12">加载中...</div>}>
        <TaskBoard tasks={tasks} />
      </Suspense>

      {tasks.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">暂无符合条件的任务</p>
        </div>
      )}
    </div>
  )
}
