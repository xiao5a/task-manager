import { prisma } from '@/lib/prisma'
import { SettingsContent } from '@/components/settings-content'

async function getDepartments() {
  return await prisma.department.findMany({
    include: {
      _count: {
        select: {
          tasks: true,
          users: true
        }
      }
    },
    orderBy: { name: 'asc' }
  })
}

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
    orderBy: { name: 'asc' }
  })
}

async function getDepartmentsForUsers() {
  return await prisma.department.findMany({
    select: {
      id: true,
      name: true
    },
    orderBy: { name: 'asc' }
  })
}

export default async function SettingsPage() {
  const [departments, users, departmentsForUsers] = await Promise.all([
    getDepartments(),
    getUsers(),
    getDepartmentsForUsers()
  ])

  return <SettingsContent departments={departments} users={users} departmentsForUsers={departmentsForUsers} />
}
