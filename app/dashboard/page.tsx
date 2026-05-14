import { prisma } from '@/lib/prisma'
import { StatsCard } from '@/components/stats-card'
import { UrgentTasks } from '@/components/urgent-tasks'
import { StaleTasks } from '@/components/stale-tasks'
import { startOfWeek, endOfWeek } from 'date-fns'
import {
  ClipboardList,
  Clock,
  AlertCircle,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react'

async function getDashboardStats() {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  const [
    pendingCount,
    inProgressCount,
    awaitingCount,
    completedThisWeekCount,
    allTasks,
  ] = await Promise.all([
    prisma.task.count({
      where: { status: 'PENDING' },
    }),
    prisma.task.count({
      where: { status: 'IN_PROGRESS' },
    }),
    prisma.task.count({
      where: { status: 'AWAITING' },
    }),
    prisma.task.count({
      where: {
        status: 'COMPLETED',
        completedAt: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
    }),
    prisma.task.findMany({
      include: {
        department: true,
        nextSteps: true,
        deliverables: true,
        tags: true,
        comments: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }),
  ])

  return {
    pendingCount,
    inProgressCount,
    awaitingCount,
    completedThisWeekCount,
    allTasks,
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">数据看板</h1>
        <p className="text-muted-foreground mt-2">
          查看任务统计和重要项目概览
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="待处理"
          value={stats.pendingCount}
          icon={<ClipboardList className="w-6 h-6 text-primary" />}
          description="需要开始的任务"
          className="border-l-4 border-l-gray-400"
        />
        <StatsCard
          title="进行中"
          value={stats.inProgressCount}
          icon={<Clock className="w-6 h-6 text-primary" />}
          description="正在执行的任务"
          className="border-l-4 border-l-blue-400"
        />
        <StatsCard
          title="等待中"
          value={stats.awaitingCount}
          icon={<AlertCircle className="w-6 h-6 text-primary" />}
          description="等待外部响应"
          className="border-l-4 border-l-yellow-400"
        />
        <StatsCard
          title="本周完成"
          value={stats.completedThisWeekCount}
          icon={<CheckCircle2 className="w-6 h-6 text-primary" />}
          description="本周已完成的任务"
          className="border-l-4 border-l-green-400"
        />
      </div>

      {/* 任务列表 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <UrgentTasks tasks={stats.allTasks} />
        <StaleTasks tasks={stats.allTasks} />
      </div>
    </div>
  )
}
