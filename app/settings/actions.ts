'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// 获取所有用户
export async function getUsers() {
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

// 创建用户
export async function createUser(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const departmentId = formData.get('departmentId') as string

  if (!name || !email || !departmentId) {
    throw new Error('姓名、邮箱和部门为必填项')
  }

  // 检查邮箱是否已存在
  const existingUser = await prisma.user.findUnique({
    where: { email }
  })

  if (existingUser) {
    throw new Error('该邮箱已被使用')
  }

  await prisma.user.create({
    data: {
      name,
      email,
      departmentId,
      active: true
    }
  })

  revalidatePath('/settings/users')
}

// 更新用户
export async function updateUser(userId: string, formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const departmentId = formData.get('departmentId') as string
  const active = formData.get('active') === 'true'

  if (!name || !email || !departmentId) {
    throw new Error('姓名、邮箱和部门为必填项')
  }

  // 检查邮箱是否被其他用户使用
  const existingUser = await prisma.user.findFirst({
    where: {
      email,
      NOT: {
        id: userId
      }
    }
  })

  if (existingUser) {
    throw new Error('该邮箱已被其他用户使用')
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      email,
      departmentId,
      active
    }
  })

  revalidatePath('/settings/users')
  revalidatePath('/tasks')
}

// 删除用户
export async function deleteUser(userId: string) {
  // 检查用户是否有任务
  const taskCount = await prisma.task.count({
    where: {
      assigneeId: userId
    }
  })

  if (taskCount > 0) {
    throw new Error(`该用户有 ${taskCount} 个分配的任务，无法删除`)
  }

  await prisma.user.delete({
    where: { id: userId }
  })

  revalidatePath('/settings/users')
  revalidatePath('/tasks')
}

// 停用用户
export async function deactivateUser(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      active: false
    }
  })

  revalidatePath('/settings/users')
  revalidatePath('/tasks')
}

// 激活用户
export async function activateUser(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      active: true
    }
  })

  revalidatePath('/settings/users')
  revalidatePath('/tasks')
}

// ==================== 部门管理 ====================

// 创建部门
export async function createDepartment(formData: FormData) {
  const name = formData.get('name') as string

  if (!name || name.trim() === '') {
    throw new Error('部门名称不能为空')
  }

  try {
    await prisma.department.create({
      data: { name: name.trim() }
    })

    revalidatePath('/settings/departments')
    revalidatePath('/tasks')
  } catch (error) {
    throw new Error('创建部门失败，可能是部门名称已存在')
  }
}

// 更新部门
export async function updateDepartment(departmentId: string, formData: FormData) {
  const name = formData.get('name') as string

  if (!name || name.trim() === '') {
    throw new Error('部门名称不能为空')
  }

  try {
    await prisma.department.update({
      where: { id: departmentId },
      data: { name: name.trim() }
    })

    revalidatePath('/settings/departments')
    revalidatePath('/tasks')
  } catch (error) {
    throw new Error('更新部门失败，可能是部门名称已存在')
  }
}

// 删除部门
export async function deleteDepartment(departmentId: string) {
  // 检查部门是否有关联的任务
  const taskCount = await prisma.task.count({
    where: { departmentId }
  })

  if (taskCount > 0) {
    throw new Error(`无法删除该部门，因为还有 ${taskCount} 个任务关联到此部门。请先删除或转移这些任务。`)
  }

  // 检查部门是否有关联的用户
  const userCount = await prisma.user.count({
    where: { departmentId }
  })

  if (userCount > 0) {
    throw new Error(`无法删除该部门，因为还有 ${userCount} 个用户关联到此部门。请先删除或转移这些用户。`)
  }

  try {
    await prisma.department.delete({
      where: { id: departmentId }
    })

    revalidatePath('/settings/departments')
    revalidatePath('/tasks')
  } catch (error) {
    throw new Error('删除部门失败')
  }
}

// 获取所有部门
export async function getDepartments() {
  return await prisma.department.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          tasks: true,
          users: true
        }
      }
    }
  })
}

// 获取单个部门
export async function getDepartment(departmentId: string) {
  return await prisma.department.findUnique({
    where: { id: departmentId },
    include: {
      _count: {
        select: {
          tasks: true,
          users: true
        }
      }
    }
  })
}
