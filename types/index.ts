import { Task, Department, NextStep, Deliverable, Tag, Comment } from '@prisma/client'

export type TaskWithRelations = Task & {
  department: Department
  nextSteps: NextStep[]
  deliverables: Deliverable[]
  tags: Tag[]
  comments: Comment[]
}

export type TaskFormData = {
  title: string
  description?: string
  departmentId: string
  assignee?: string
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
