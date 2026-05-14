'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Trash2, Check } from 'lucide-react'
import { NextStep } from '@prisma/client'
import { createNextStep, toggleNextStep, deleteNextStep } from '@/app/tasks/actions'

interface NextStepsListProps {
  taskId: string
  steps: NextStep[]
}

export function NextStepsList({ taskId, steps }: NextStepsListProps) {
  const [newStep, setNewStep] = useState('')
  const [localSteps, setLocalSteps] = useState(steps)

  const handleAddStep = async () => {
    if (!newStep.trim()) return

    try {
      await createNextStep(taskId, newStep)
      setNewStep('')
      // 重新加载页面或更新本地状态
      window.location.reload()
    } catch (error) {
      console.error('添加下一步失败:', error)
    }
  }

  const handleToggleStep = async (stepId: string, completed: boolean) => {
    try {
      await toggleNextStep(stepId, !completed)
      setLocalSteps(localSteps.map(step =>
        step.id === stepId ? { ...step, completed: !completed } : step
      ))
    } catch (error) {
      console.error('更新步骤状态失败:', error)
    }
  }

  const handleDeleteStep = async (stepId: string) => {
    if (!confirm('确定要删除这个步骤吗？')) return

    try {
      await deleteNextStep(stepId)
      setLocalSteps(localSteps.filter(step => step.id !== stepId))
    } catch (error) {
      console.error('删除步骤失败:', error)
    }
  }

  const sortedSteps = [...localSteps].sort((a, b) => a.order - b.order)
  const completedCount = localSteps.filter(s => s.completed).length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">下一步事项</h3>
        <span className="text-sm text-gray-500">
          {completedCount} / {localSteps.length} 已完成
        </span>
      </div>

      <div className="space-y-2">
        {sortedSteps.map((step) => (
          <div
            key={step.id}
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              step.completed ? 'bg-gray-50' : 'bg-white'
            }`}
          >
            <button
              onClick={() => handleToggleStep(step.id, step.completed)}
              className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                step.completed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 hover:border-green-500'
              }`}
            >
              {step.completed && <Check className="w-4 h-4" />}
            </button>

            <span
              className={`flex-1 ${
                step.completed ? 'line-through text-gray-400' : 'text-gray-900'
              }`}
            >
              {step.description}
            </span>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteStep(step.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="添加新的下一步..."
          value={newStep}
          onChange={(e) => setNewStep(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddStep()}
        />
        <Button onClick={handleAddStep} disabled={!newStep.trim()}>
          <Plus className="w-4 h-4 mr-2" />
          添加
        </Button>
      </div>
    </div>
  )
}
