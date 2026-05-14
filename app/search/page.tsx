'use client'

import { useState, useEffect } from 'react'
import { Search, X, Filter, Loader2 } from 'lucide-react'
import { DEPARTMENTS, TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { TaskWithRelations } from '@/types'
import { TaskCard } from '@/components/task-card'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    priority: '',
    assignee: ''
  })
  const [results, setResults] = useState<TaskWithRelations[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [assignees, setAssignees] = useState<string[]>([])

  // 获取所有可能的负责人（从初始搜索结果中提取）
  useEffect(() => {
    if (results.length > 0) {
      const uniqueAssignees = Array.from(
        new Set(results.map(task => task.assignee?.name).filter(Boolean))
      ) as string[]
      setAssignees(uniqueAssignees)
    }
  }, [results])

  // 执行搜索
  const performSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim() && !Object.values(filters).some(v => v)) {
      return
    }

    setLoading(true)
    setHasSearched(true)

    try {
      const params = new URLSearchParams()
      if (searchQuery.trim()) params.set('q', searchQuery)
      if (filters.department) params.set('department', filters.department)
      if (filters.status) params.set('status', filters.status)
      if (filters.priority) params.set('priority', filters.priority)
      if (filters.assignee) params.set('assignee', filters.assignee)

      const response = await fetch(`/api/search?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setResults(data.tasks)
      } else {
        console.error('Search failed:', data.error)
        setResults([])
      }
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  // 处理搜索表单提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    performSearch()
  }

  // 处理筛选器变化
  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    // 自动执行搜索
    performSearch(query)
  }

  // 清除所有筛选条件
  const clearAllFilters = () => {
    setQuery('')
    setFilters({
      department: '',
      status: '',
      priority: '',
      assignee: ''
    })
    setResults([])
    setHasSearched(false)
    setAssignees([])
  }

  // 清除单个筛选条件
  const clearFilter = (key: string) => {
    const newFilters = { ...filters, [key]: '' }
    setFilters(newFilters)
    performSearch(query)
  }

  const activeFilterCount = Object.values(filters).filter(v => v).length

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">搜索任务</h1>
        <p className="text-gray-600 mt-2">
          搜索标题、描述或负责人，并使用筛选器精确定位任务
        </p>
      </div>

      {/* 搜索框和主要操作 */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <form onSubmit={handleSubmit} className="mb-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入搜索关键词..."
                className="w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 border rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors relative"
            >
              <Filter className="w-5 h-5" />
              筛选
              {activeFilterCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-blue-300 transition-colors"
            >
              {loading ? '搜索中...' : '搜索'}
            </button>
          </div>
        </form>

        {/* 筛选器面板 */}
        {showFilters && (
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 部门筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  部门
                </label>
                <select
                  value={filters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">所有部门</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* 状态筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  状态
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">所有状态</option>
                  {TASK_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 优先级筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  优先级
                </label>
                <select
                  value={filters.priority}
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">所有优先级</option>
                  {PRIORITIES.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 负责人筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  负责人
                </label>
                <select
                  value={filters.assignee}
                  onChange={(e) => handleFilterChange('assignee', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  disabled={assignees.length === 0}
                >
                  <option value="">所有负责人</option>
                  {assignees.map((assignee) => (
                    <option key={assignee} value={assignee}>
                      {assignee}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 活跃筛选条件显示 */}
        {(query || activeFilterCount > 0) && (
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <span className="text-sm text-gray-600">活跃筛选:</span>
            {query && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                搜索: {query}
                <button
                  onClick={() => {
                    setQuery('')
                    performSearch('')
                  }}
                  className="hover:text-blue-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.department && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                部门: {filters.department}
                <button
                  onClick={() => clearFilter('department')}
                  className="hover:text-gray-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.status && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                状态: {TASK_STATUSES.find(s => s.value === filters.status)?.label}
                <button
                  onClick={() => clearFilter('status')}
                  className="hover:text-gray-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.priority && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                优先级: {PRIORITIES.find(p => p.value === filters.priority)?.label}
                <button
                  onClick={() => clearFilter('priority')}
                  className="hover:text-gray-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.assignee && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                负责人: {filters.assignee}
                <button
                  onClick={() => clearFilter('assignee')}
                  className="hover:text-gray-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-sm text-red-600 hover:text-red-800 ml-2"
            >
              清除全部
            </button>
          </div>
        )}
      </div>

      {/* 搜索结果 */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
          <p className="text-gray-600">搜索中...</p>
        </div>
      )}

      {!loading && hasSearched && (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              搜索结果 ({results.length})
            </h2>
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-12 text-center">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                未找到匹配的任务
              </h3>
              <p className="text-gray-600 mb-4">
                请尝试调整搜索关键词或筛选条件
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                清除所有筛选
              </button>
            </div>
          )}
        </div>
      )}

      {/* 初始状态提示 */}
      {!loading && !hasSearched && (
        <div className="bg-gray-50 rounded-lg p-12 text-center">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            开始搜索任务
          </h2>
          <p className="text-gray-600 mb-6">
            输入关键词搜索任务标题、描述或负责人，使用筛选器精确定位
          </p>
          <div className="max-w-md mx-auto">
            <h3 className="text-sm font-medium text-gray-700 mb-3">搜索提示:</h3>
            <ul className="text-left text-sm text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-blue-500">•</span>
                <span>搜索任务标题、描述中的关键词</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500">•</span>
                <span>搜索负责人姓名查找相关任务</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500">•</span>
                <span>结合筛选器按部门、状态、优先级过滤</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500">•</span>
                <span>搜索不区分大小写</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
