'use client'

import { useState } from 'react'
import { DepartmentList } from '@/components/department-list'
import { UserList } from '@/components/user-list'
import { DepartmentFormDialog } from '@/components/department-form-dialog'
import { UserWithRelations } from '@/types'

interface Department {
  id: string
  name: string
  _count: {
    tasks: number
    users: number
  }
}

interface SettingsContentProps {
  departments: Department[]
  users: UserWithRelations[]
  departmentsForUsers: Array<{ id: string; name: string }>
}

export function SettingsContent({ departments, users, departmentsForUsers }: SettingsContentProps) {
  const [activeTab, setActiveTab] = useState<'departments' | 'users'>('departments')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">设置</h1>
        <p className="text-gray-600 mt-2">管理部门和用户信息</p>
      </div>

      {/* 标签页导航 */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('departments')}
            className={`${
              activeTab === 'departments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            部门管理
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            用户管理
          </button>
        </nav>
      </div>

      {/* 部门管理标签页 */}
      {activeTab === 'departments' && (
        <div>
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold">部门列表</h2>
            <DepartmentFormDialog />
          </div>
          <DepartmentList departments={departments} />
        </div>
      )}

      {/* 用户管理标签页 */}
      {activeTab === 'users' && (
        <div>
          <h2 className="text-xl font-semibold mb-6">用户列表</h2>
          <UserList users={users} departments={departmentsForUsers} />
        </div>
      )}
    </div>
  )
}
