import { Suspense } from 'react'
import { getDepartments } from '@/app/settings/actions'
import { DepartmentList } from '@/components/department-list'
import { DepartmentFormDialog } from '@/components/department-form-dialog'

export default async function DepartmentsPage() {
  const departments = await getDepartments()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">部门管理</h1>
          <p className="text-gray-600 mt-2">管理系统中的所有部门</p>
        </div>
        <DepartmentFormDialog />
      </div>

      <Suspense fallback={<div className="text-center py-12">加载中...</div>}>
        <DepartmentList departments={departments} />
      </Suspense>

      {departments.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">暂无部门，请添加第一个部门</p>
        </div>
      )}
    </div>
  )
}
