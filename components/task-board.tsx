import { TaskWithRelations } from '@/types'
import { TaskCard } from './task-card'
import { TASK_STATUSES } from '@/lib/constants'

interface TaskBoardProps {
  tasks: TaskWithRelations[]
}

export function TaskBoard({ tasks }: TaskBoardProps) {
  const groupedTasks = TASK_STATUSES.reduce((acc, status) => {
    acc[status.value] = tasks.filter(task => task.status === status.value)
    return acc
  }, {} as Record<string, TaskWithRelations[]>)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {TASK_STATUSES.map((status) => {
        const statusTasks = groupedTasks[status.value] || []
        return (
          <div key={status.value} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-700">{status.label}</h2>
              <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                {statusTasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {statusTasks.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">
                  暂无任务
                </div>
              ) : (
                statusTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
