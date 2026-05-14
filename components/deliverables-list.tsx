'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, CheckCircle, FileText } from 'lucide-react'
import { Deliverable } from '@prisma/client'
import { DELIVERABLE_TYPES } from '@/lib/constants'
import { createDeliverable, verifyDeliverable, deleteDeliverable } from '@/app/tasks/actions'

interface DeliverablesListProps {
  taskId: string
  deliverables: Deliverable[]
}

export function DeliverablesList({ taskId, deliverables }: DeliverablesListProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState<{
    type: string
    title: string
    description: string
    filePath: string
  }>({
    type: 'DOCUMENT',
    title: '',
    description: '',
    filePath: ''
  })

  const handleAddDeliverable = async () => {
    if (!formData.title.trim()) return

    try {
      await createDeliverable(
        taskId,
        formData.type,
        formData.title,
        formData.description,
        formData.filePath
      )
      setShowAddForm(false)
      setFormData({ type: 'DOCUMENT', title: '', description: '', filePath: '' })
      window.location.reload()
    } catch (error) {
      console.error('添加产出失败:', error)
    }
  }

  const handleVerify = async (deliverableId: string) => {
    try {
      await verifyDeliverable(deliverableId)
      window.location.reload()
    } catch (error) {
      console.error('验证产出失败:', error)
    }
  }

  const handleDelete = async (deliverableId: string) => {
    if (!confirm('确定要删除这个产出吗？')) return

    try {
      await deleteDeliverable(deliverableId)
      window.location.reload()
    } catch (error) {
      console.error('删除产出失败:', error)
    }
  }

  const getTypeLabel = (type: string) => {
    return DELIVERABLE_TYPES.find(t => t.value === type)?.label || type
  }

  const verifiedCount = deliverables.filter(d => d.verified).length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">完成产出</h3>
        <span className="text-sm text-gray-500">
          {verifiedCount} / {deliverables.length} 已验证
        </span>
      </div>

      <div className="space-y-3">
        {deliverables.map((deliverable) => (
          <div
            key={deliverable.id}
            className={`p-4 rounded-lg border ${
              deliverable.verified ? 'bg-green-50 border-green-200' : 'bg-white'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                <h4 className="font-medium">{deliverable.title}</h4>
                {deliverable.verified && (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    已验证
                  </Badge>
                )}
              </div>
              <div className="flex gap-2">
                {!deliverable.verified && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleVerify(deliverable.id)}
                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    验证
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(deliverable.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-1 text-sm text-gray-600">
              <p>
                <span className="font-medium">类型:</span> {getTypeLabel(deliverable.type)}
              </p>
              {deliverable.description && (
                <p>
                  <span className="font-medium">说明:</span> {deliverable.description}
                </p>
              )}
              {deliverable.filePath && (
                <p>
                  <span className="font-medium">文件:</span> {deliverable.filePath}
                </p>
              )}
              {deliverable.verifiedAt && (
                <p className="text-xs text-gray-500">
                  验证时间: {new Date(deliverable.verifiedAt).toLocaleString('zh-CN')}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {showAddForm ? (
        <div className="p-4 border rounded-lg bg-gray-50 space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">类型</label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value || 'DOCUMENT' })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DELIVERABLE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">标题</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="输入产出标题"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">说明</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="详细说明（可选）"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">文件路径</label>
            <Input
              value={formData.filePath}
              onChange={(e) => setFormData({ ...formData, filePath: e.target.value })}
              placeholder="文件路径或链接（可选）"
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleAddDeliverable} disabled={!formData.title.trim()}>
              确认添加
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddForm(false)
                setFormData({ type: 'DOCUMENT', title: '', description: '', filePath: '' })
              }}
            >
              取消
            </Button>
          </div>
        </div>
      ) : (
        <Button onClick={() => setShowAddForm(true)} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          添加完成产出
        </Button>
      )}
    </div>
  )
}
