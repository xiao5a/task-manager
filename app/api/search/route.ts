import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q') || ''
    const department = searchParams.get('department')
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assignee = searchParams.get('assignee')

    const where: any = {}

    // 全文搜索 - 搜索标题、描述和负责人
    // 注意：SQLite 不支持 mode: 'insensitive'，所以我们使用多个大小写组合
    if (query && query.trim()) {
      const searchTerm = query.trim()
      const searchTermLower = searchTerm.toLowerCase()
      const searchTermUpper = searchTerm.toUpperCase()

      where.OR = [
        { title: { contains: searchTerm } },
        { title: { contains: searchTermLower } },
        { title: { contains: searchTermUpper } },
        { description: { contains: searchTerm } },
        { description: { contains: searchTermLower } },
        { description: { contains: searchTermUpper } },
        { assignee: { name: { contains: searchTerm } } },
        { assignee: { name: { contains: searchTermLower } } },
        { assignee: { name: { contains: searchTermUpper } } }
      ]
    }

    // 部门筛选
    if (department) {
      where.department = {
        name: department
      }
    }

    // 状态筛选
    if (status) {
      where.status = status
    }

    // 优先级筛选
    if (priority) {
      where.priority = priority
    }

    // 负责人筛选
    if (assignee) {
      where.assigneeId = assignee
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
          orderBy: { createdAt: 'desc' },
          take: 3
        }
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    })

    // 高亮匹配的文本
    const tasksWithHighlights = tasks.map(task => {
      const taskObj = { ...task }

      if (query && query.trim()) {
        const searchTerm = query.trim().toLowerCase()

        // 高亮标题
        if (task.title.toLowerCase().includes(searchTerm)) {
          taskObj.title = highlightText(task.title, searchTerm)
        }

        // 高亮描述
        if (task.description && task.description.toLowerCase().includes(searchTerm)) {
          taskObj.description = highlightText(task.description, searchTerm)
        }

        // 高亮负责人
        if (task.assignee && task.assignee.name && task.assignee.name.toLowerCase().includes(searchTerm)) {
          taskObj.assignee = {
            ...task.assignee,
            name: highlightText(task.assignee.name, searchTerm)
          }
        }
      }

      return taskObj
    })

    return NextResponse.json({
      success: true,
      count: tasksWithHighlights.length,
      tasks: tasksWithHighlights
    })

  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      {
        success: false,
        error: '搜索失败，请稍后重试'
      },
      { status: 500 }
    )
  }
}

// 高亮文本函数
function highlightText(text: string, searchTerm: string): string {
  const regex = new RegExp(`(${escapeRegex(searchTerm)})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// 转义正则表达式特殊字符
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
