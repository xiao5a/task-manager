import { Task, Department, NextStep, Deliverable, Tag, Comment, User } from '@prisma/client'

export type TaskWithRelations = Task & {
  department: Department
  assignee?: User | null
  nextSteps: NextStep[]
  deliverables: Deliverable[]
  tags: Tag[]
  comments: Comment[]
}

export type UserWithRelations = User & {
  department: Department
  _count: {
    tasks: number
  }
}

export type TaskFormData = {
  title: string
  description?: string
  departmentId: string
  assigneeId?: string
  dueDate?: string
  priority: string
  reminderDays?: number
}

export type FilterParams = {
  department?: string
  status?: string
  priority?: string
  assignee?: string
  search?: string
}
