'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// 创建任务
export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const departmentId = formData.get('departmentId') as string
  const assigneeId = formData.get('assigneeId') as string
  const dueDate = formData.get('dueDate') as string
  const priority = formData.get('priority') as string
  const reminderDays = formData.get('reminderDays') as string

  if (!title || !departmentId) {
    throw new Error('标题和部门为必填项')
  }

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      departmentId,
      assigneeId: assigneeId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: (priority as any) || 'MEDIUM',
      reminderDays: reminderDays ? parseInt(reminderDays) : null,
    }
  })

  revalidatePath('/tasks')
  redirect('/tasks')
}

// 更新任务状态
export async function updateTaskStatus(taskId: string, status: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: status as any,
      completedAt: status === 'COMPLETED' ? new Date() : null
    }
  })

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

// 更新任务优先级
export async function updateTaskPriority(taskId: string, priority: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: { priority: priority as any }
  })

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

// 更新任务负责人
export async function updateTaskAssignee(taskId: string, assigneeId: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: { assigneeId: assigneeId || null }
  })

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

// 删除任务
export async function deleteTask(taskId: string) {
  await prisma.task.delete({
    where: { id: taskId }
  })

  revalidatePath('/tasks')
}

// 创建下一步事项
export async function createNextStep(taskId: string, description: string) {
  const maxOrder = await prisma.nextStep.findFirst({
    where: { taskId },
    orderBy: { order: 'desc' }
  })

  await prisma.nextStep.create({
    data: {
      taskId,
      description,
      order: (maxOrder?.order ?? 0) + 1
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}

// 切换下一步事项完成状态
export async function toggleNextStep(stepId: string, completed: boolean) {
  await prisma.nextStep.update({
    where: { id: stepId },
    data: {
      completed,
      completedAt: completed ? new Date() : null
    }
  })

  revalidatePath('/tasks')
}

// 删除下一步事项
export async function deleteNextStep(stepId: string) {
  await prisma.nextStep.delete({
    where: { id: stepId }
  })

  revalidatePath('/tasks')
}

// 添加完成产出
export async function createDeliverable(
  taskId: string,
  type: string,
  title: string,
  description?: string,
  filePath?: string
) {
  await prisma.deliverable.create({
    data: {
      taskId,
      type: type as any,
      title,
      description: description || null,
      filePath: filePath || null
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}

// 验证完成产出
export async function verifyDeliverable(deliverableId: string) {
  await prisma.deliverable.update({
    where: { id: deliverableId },
    data: {
      verified: true,
      verifiedAt: new Date()
    }
  })

  revalidatePath('/tasks')
}

// 删除完成产出
export async function deleteDeliverable(deliverableId: string) {
  await prisma.deliverable.delete({
    where: { id: deliverableId }
  })

  revalidatePath('/tasks')
}

// 添加任务备注
export async function addComment(taskId: string, content: string) {
  await prisma.comment.create({
    data: {
      taskId,
      content
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}
