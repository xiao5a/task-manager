import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { TaskDetail } from '@/components/task-detail'

async function getTask(id: string) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      department: true,
      assignee: true,
      nextSteps: {
        orderBy: { order: 'asc' }
      },
      deliverables: {
        orderBy: { createdAt: 'desc' }
      },
      tags: true,
      comments: {
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  return task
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

export default async function TaskDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [task, users] = await Promise.all([
    getTask(id),
    getUsers()
  ])

  if (!task) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <TaskDetail task={task} users={users} />
    </div>
  )
}
