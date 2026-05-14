export const DEPARTMENTS = ['总部', '社保处', '企税', '交付流程'] as const

export const TASK_STATUSES = [
  { value: 'PENDING', label: '待处理', color: 'bg-gray-100 text-gray-800' },
  { value: 'IN_PROGRESS', label: '进行中', color: 'bg-blue-100 text-blue-800' },
  { value: 'AWAITING', label: '等待中', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'COMPLETED', label: '已完成', color: 'bg-green-100 text-green-800' },
  { value: 'CANCELLED', label: '已取消', color: 'bg-red-100 text-red-800' },
] as const

export const PRIORITIES = [
  { value: 'LOW', label: '低', color: 'bg-green-500' },
  { value: 'MEDIUM', label: '中', color: 'bg-yellow-500' },
  { value: 'HIGH', label: '高', color: 'bg-orange-500' },
  { value: 'URGENT', label: '紧急', color: 'bg-red-500' },
] as const

export const DELIVERABLE_TYPES = [
  { value: 'DOCUMENT', label: '文档' },
  { value: 'CODE', label: '代码' },
  { value: 'CONFIG', label: '配置' },
  { value: 'MEETING_NOTE', label: '会议纪要' },
  { value: 'EMAIL', label: '邮件确认' },
  { value: 'SIGNATURE', label: '签字确认' },
  { value: 'SCREENSHOT', label: '截图证明' },
  { value: 'OTHER', label: '其他' },
] as const

export const REMINDER_OPTIONS = [
  { value: 1, label: '提前 1 天' },
  { value: 3, label: '提前 3 天' },
  { value: 5, label: '提前 5 天' },
  { value: 7, label: '提前 7 天' },
] as const
