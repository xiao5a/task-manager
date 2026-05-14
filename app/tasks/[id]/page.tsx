import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { TaskDetail } from '@/components/task-detail'

async function getTask(id: string) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      department: true,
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

export default async function TaskDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const task = await getTask(id)

  if (!task) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <TaskDetail task={task} />
    </div>
  )
}
