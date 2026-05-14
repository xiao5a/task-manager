# 工作事项管理系统实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个个人工作事项管理系统，支持任务创建、跟踪、搜索、提醒和统计功能

**Architecture:** Next.js 15 全栈应用 + Prisma ORM + SQLite 数据库，使用 Server Components 和 Server Actions

**Tech Stack:** Next.js 15, Prisma v7, SQLite, shadcn/ui, Tailwind CSS, TypeScript, date-fns, lucide-react

---

## 文件结构规划

```
task-manager/
├── prisma/
│   ├── schema.prisma              # 数据模型定义
│   ├── seed.ts                    # 初始数据
│   └── task_manager.db            # SQLite 数据库（自动生成）
├── app/
│   ├── layout.tsx                 # 根布局（导航栏）
│   ├── page.tsx                   # 首页（重定向到看板）
│   ├── globals.css                # 全局样式
│   ├── tasks/
│   │   ├── page.tsx               # 任务看板页面
│   │   ├── [id]/
│   │   │   └── page.tsx           # 任务详情页面
│   │   ├── new/
│   │   │   └── page.tsx           # 创建任务页面
│   │   └── actions.ts             # Server Actions
│   ├── dashboard/
│   │   └── page.tsx               # 数据看板页面
│   ├── search/
│   │   └── page.tsx               # 搜索页面
│   └── api/
│       ├── reminders/
│       │   └── route.ts           # 提醒 API
│       ├── search/
│       │   └── route.ts           # 搜索 API
│       └── stats/
│           └── route.ts           # 统计 API
├── components/
│   ├── ui/                        # shadcn/ui 组件（自动生成）
│   ├── task-board.tsx             # 任务看板组件
│   ├── task-card.tsx              # 任务卡片组件
│   ├── task-filters.tsx           # 筛选组件
│   ├── task-detail.tsx            # 任务详情组件
│   ├── next-steps-list.tsx        # 下一步事项列表
│   ├── deliverables-list.tsx      # 完成产出列表
│   ├── create-task-dialog.tsx     # 创建任务对话框
│   ├── stats-card.tsx             # 统计卡片
│   ├── urgent-tasks.tsx           # 紧急任务列表
│   └── stale-tasks.tsx            # 长期未更新列表
├── lib/
│   ├── prisma.ts                  # Prisma 客户端单例
│   ├── utils.ts                   # 工具函数
│   ├── constants.ts               # 常量定义
│   └── cron.ts                    # 定时任务（可选）
├── types/
│   └── index.ts                   # TypeScript 类型定义
├── .env                           # 环境变量
├── next.config.js                 # Next.js 配置
├── tailwind.config.ts             # Tailwind 配置
├── tsconfig.json                  # TypeScript 配置
└── package.json                   # 项目依赖
```

---

## Task 1: 项目初始化

**Files:**
- Create: `~/Desktop/工作项目/task-manager/package.json`
- Create: `~/Desktop/工作项目/task-manager/next.config.js`
- Create: `~/Desktop/工作项目/task-manager/tsconfig.json`
- Create: `~/Desktop/工作项目/task-manager/tailwind.config.ts`
- Create: `~/Desktop/工作项目/task-manager/.env`
- Create: `~/Desktop/工作项目/task-manager/.gitignore`

- [ ] **Step 1: 创建项目目录并初始化**

```bash
cd ~/Desktop/工作项目
npx create-next-app@latest task-manager --typescript --tailwind --app --no-src-dir --import-alias "@/*"
```

Expected: 项目创建完成，进入项目目录

- [ ] **Step 2: 安装 Prisma 和相关依赖**

```bash
cd ~/Desktop/工作项目/task-manager
npm install prisma @prisma/client
npm install date-fns clsx tailwind-merge lucide-react
npm install -D @types/node ts-node
```

Expected: 依赖安装完成

- [ ] **Step 3: 初始化 Prisma**

```bash
npx prisma init --datasource-provider sqlite
```

Expected: 生成 `prisma/schema.prisma` 文件

- [ ] **Step 4: 初始化 shadcn/ui**

```bash
npx shadcn@latest init
```

在交互提示中选择：
- TypeScript: Yes
- Style: Default
- Base color: Slate
- CSS variables: Yes

Expected: 生成 `components.json` 配置文件

- [ ] **Step 5: 安装基础 shadcn/ui 组件**

```bash
npx shadcn@latest add button card input textarea select badge dialog dropdown-menu
```

Expected: 组件安装到 `components/ui/` 目录

- [ ] **Step 6: 创建 .gitignore 文件**

```bash
cat > .gitignore << 'EOF'
# dependencies
node_modules
.pnp
.pnp.js

# testing
coverage

# next.js
.next/
out/
build

# production
dist

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# database
*.db
*.db-journal
prisma/migrations

# IDE
.idea
.vscode
*.swp
*.swo
EOF
```

Expected: .gitignore 文件创建

- [ ] **Step 7: 创建 .env 文件**

```bash
cat > .env << 'EOF'
DATABASE_URL="file:./prisma/task_manager.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
EOF
```

Expected: .env 文件创建

- [ ] **Step 8: 提交初始配置**

```bash
git add .
git commit -m "chore: initialize Next.js project with Prisma and shadcn/ui"
```

Expected: Git 提交完成

---

## Task 2: Prisma 数据模型配置

**Files:**
- Modify: `~/Desktop/工作项目/task-manager/prisma/schema.prisma`
- Create: `~/Desktop/工作项目/task-manager/prisma/seed.ts`

- [ ] **Step 1: 编写 Prisma Schema**

创建完整的 `prisma/schema.prisma`：

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./task_manager.db"
}

model Task {
  id          String       @id @default(cuid())
  title       String
  description String?
  department  Department   @relation(fields: [departmentId], references: [id])
  departmentId String
  assignee    String?
  status      TaskStatus   @default(PENDING)
  priority    Priority     @default(MEDIUM)
  dueDate     DateTime?
  completedAt DateTime?
  reminderSent Boolean     @default(false)
  reminderDays Int?
  nextSteps    NextStep[]
  deliverables Deliverable[]
  tags        Tag[]
  comments    Comment[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}

model Department {
  id        String   @id @default(cuid())
  name      String   @unique
  tasks     Task[]
  createdAt DateTime @default(now())
}

model NextStep {
  id          String   @id @default(cuid())
  task        Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
  taskId      String
  description String
  completed   Boolean  @default(false)
  completedAt DateTime?
  order       Int
  createdAt   DateTime @default(now())
}

model Deliverable {
  id          String           @id @default(cuid())
  task        Task             @relation(fields: [taskId], references: [id], onDelete: Cascade)
  taskId      String
  type        DeliverableType
  title       String
  description String?
  filePath    String?
  fileUrl     String?
  verified    Boolean          @default(false)
  verifiedAt  DateTime?
  createdAt   DateTime         @default(now())
}

model Tag {
  id        String   @id @default(cuid())
  name      String   @unique
  color     String?
  tasks     Task[]
  createdAt DateTime @default(now())
}

model Comment {
  id        String   @id @default(cuid())
  task      Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
  taskId    String
  content   String
  createdAt DateTime @default(now())
}

enum TaskStatus {
  PENDING
  IN_PROGRESS
  AWAITING
  COMPLETED
  CANCELLED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum DeliverableType {
  DOCUMENT
  CODE
  CONFIG
  MEETING_NOTE
  EMAIL
  SIGNATURE
  SCREENSHOT
  OTHER
}
```

Expected: schema.prisma 文件更新

- [ ] **Step 2: 生成 Prisma 客户端并创建数据库**

```bash
npx prisma migrate dev --name init
```

Expected: 数据库迁移完成，Prisma 客户端生成

- [ ] **Step 3: 创建种子数据文件**

创建 `prisma/seed.ts`：

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始初始化数据...')

  // 创建默认部门
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: '总部' },
      update: {},
      create: { name: '总部' }
    }),
    prisma.department.upsert({
      where: { name: '社保处' },
      update: {},
      create: { name: '社保处' }
    }),
    prisma.department.upsert({
      where: { name: '企税' },
      update: {},
      create: { name: '企税' }
    }),
    prisma.department.upsert({
      where: { name: '交付流程' },
      update: {},
      create: { name: '交付流程' }
    })
  ])

  const deptMap = Object.fromEntries(
    departments.map(d => [d.name, d.id])
  )

  // 创建初始任务
  await prisma.task.createMany({
    data: [
      {
        title: '知识库迁移',
        departmentId: deptMap['总部'],
        assignee: '段亮',
        dueDate: new Date('2026-05-22'),
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        reminderDays: 3,
        description: '将现有知识库内容迁移到新的分类结构'
      },
      {
        title: '灵活就业退费 - 增加社保退付字段',
        departmentId: deptMap['社保处'],
        assignee: '刘胜',
        priority: 'HIGH',
        status: 'PENDING',
        description: '需要需求单，已截图医保'
      },
      {
        title: '二次缴费核定单退费需求变更',
        departmentId: deptMap['社保处'],
        assignee: '李琴',
        priority: 'MEDIUM',
        status: 'PENDING',
        description: '详见局方需求变更单，需要录入IPS'
      },
      {
        title: '查询需求探讨',
        departmentId: deptMap['社保处'],
        assignee: '李琴',
        priority: 'LOW',
        status: 'AWAITING',
        description: '等待需求签字确认'
      },
      {
        title: '股权转让项目',
        departmentId: deptMap['企税'],
        assignee: '何苗',
        priority: 'MEDIUM',
        status: 'PENDING'
      },
      {
        title: '财税哨兵',
        departmentId: deptMap['企税'],
        assignee: '吴渊',
        priority: 'MEDIUM',
        status: 'PENDING'
      },
      {
        title: '规范开发类交付流程',
        departmentId: deptMap['交付流程'],
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        description: '必须见需求单，无单子不开工'
      }
    ]
  })

  console.log('✅ 数据初始化完成')
}

main()
  .catch((e) => {
    console.error('❌ 数据初始化失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Expected: seed.ts 文件创建

- [ ] **Step 4: 更新 package.json 添加 seed 脚本**

在 `package.json` 的 `prisma` 部分添加：

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

Expected: package.json 更新

- [ ] **Step 5: 运行种子数据**

```bash
npx prisma db seed
```

Expected: 种子数据导入成功

- [ ] **Step 6: 验证数据库（可选）**

```bash
npx prisma studio
```

Expected: Prisma Studio 打开，可以看到数据

- [ ] **Step 7: 提交数据模型**

```bash
git add prisma/
git commit -m "feat: define Prisma schema and seed data"
```

Expected: Git 提交完成

---

## Task 3: 工具函数和常量定义

**Files:**
- Create: `~/Desktop/工作项目/task-manager/lib/prisma.ts`
- Create: `~/Desktop/工作项目/task-manager/lib/utils.ts`
- Create: `~/Desktop/工作项目/task-manager/lib/constants.ts`
- Create: `~/Desktop/工作项目/task-manager/types/index.ts`

- [ ] **Step 1: 创建 Prisma 客户端单例**

创建 `lib/prisma.ts`：

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

Expected: lib/prisma.ts 文件创建

- [ ] **Step 2: 创建工具函数**

创建 `lib/utils.ts`：

```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | null): string {
  if (!date) return '未设置'
  return format(date, 'yyyy-MM-dd', { locale: zhCN })
}

export function formatRelativeTime(date: Date | null): string {
  if (!date) return ''
  return formatDistanceToNow(date, { locale: zhCN, addSuffix: true })
}

export function getDaysRemaining(dueDate: Date | null): number | null {
  if (!dueDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  const diff = due.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function isOverdue(dueDate: Date | null): boolean {
  if (!dueDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return dueDate < today
}

export function getDateStatusColor(dueDate: Date | null): string {
  const daysRemaining = getDaysRemaining(dueDate)

  if (daysRemaining === null) return 'text-gray-400'
  if (isOverdue(dueDate)) return 'text-red-600 font-semibold'
  if (daysRemaining <= 2) return 'text-orange-600'
  if (daysRemaining <= 7) return 'text-yellow-600'
  return 'text-gray-600'
}
```

Expected: lib/utils.ts 文件创建

- [ ] **Step 3: 创建常量定义**

创建 `lib/constants.ts`：

```typescript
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
```

Expected: lib/constants.ts 文件创建

- [ ] **Step 4: 创建 TypeScript 类型定义**

创建 `types/index.ts`：

```typescript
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
```

Expected: types/index.ts 文件创建

- [ ] **Step 5: 提交工具函数和类型**

```bash
git add lib/ types/
git commit -m "feat: add utility functions, constants, and type definitions"
```

Expected: Git 提交完成

---

## Task 4: 应用布局和导航

**Files:**
- Modify: `~/Desktop/工作项目/task-manager/app/layout.tsx`
- Modify: `~/Desktop/工作项目/task-manager/app/page.tsx`
- Modify: `~/Desktop/工作项目/task-manager/app/globals.css`

- [ ] **Step 1: 更新根布局**

修改 `app/layout.tsx`：

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '工作事项管理系统',
  description: '个人工作事项跟踪和管理',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <nav className="border-b bg-white">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900">工作事项管理</h1>
              <div className="flex gap-6 text-sm">
                <Link href="/tasks" className="text-gray-700 hover:text-gray-900 transition-colors">
                  看板
                </Link>
                <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 transition-colors">
                  概览
                </Link>
                <Link href="/search" className="text-gray-700 hover:text-gray-900 transition-colors">
                  搜索
                </Link>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

Expected: app/layout.tsx 更新

- [ ] **Step 2: 更新首页为重定向**

修改 `app/page.tsx`：

```typescript
import { redirect } from 'next/navigation'

export default function HomePage() {
  redirect('/tasks')
}
```

Expected: app/page.tsx 更新

- [ ] **Step 3: 更新全局样式**

确保 `app/globals.css` 包含 Tailwind 指令：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

Expected: app/globals.css 更新

- [ ] **Step 4: 提交布局修改**

```bash
git add app/
git commit -m "feat: add app layout with navigation"
```

Expected: Git 提交完成

---

## Task 5: Server Actions 实现

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/tasks/actions.ts`

- [ ] **Step 1: 创建 Server Actions 文件**

创建 `app/tasks/actions.ts`：

```typescript
'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// 创建任务
export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const departmentId = formData.get('departmentId') as string
  const assignee = formData.get('assignee') as string
  const dueDate = formData.get('dueDate') as string
  const priority = formData.get('priority') as string
  const reminderDays = formData.get('reminderDays') as string

  if (!title || !departmentId) {
    throw new Error('标题和部门为必填项')
  }

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      departmentId,
      assignee: assignee || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: (priority as any) || 'MEDIUM',
      reminderDays: reminderDays ? parseInt(reminderDays) : null,
    }
  })

  revalidatePath('/tasks')
  redirect('/tasks')
}

// 更新任务状态
export async function updateTaskStatus(taskId: string, status: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: status as any,
      completedAt: status === 'COMPLETED' ? new Date() : null
    }
  })

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

// 更新任务优先级
export async function updateTaskPriority(taskId: string, priority: string) {
  await prisma.task.update({
    where: { id: taskId },
    data: { priority: priority as any }
  })

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

// 删除任务
export async function deleteTask(taskId: string) {
  await prisma.task.delete({
    where: { id: taskId }
  })

  revalidatePath('/tasks')
}

// 创建下一步事项
export async function createNextStep(taskId: string, description: string) {
  const maxOrder = await prisma.nextStep.findFirst({
    where: { taskId },
    orderBy: { order: 'desc' }
  })

  await prisma.nextStep.create({
    data: {
      taskId,
      description,
      order: (maxOrder?.order ?? 0) + 1
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}

// 切换下一步事项完成状态
export async function toggleNextStep(stepId: string, completed: boolean) {
  await prisma.nextStep.update({
    where: { id: stepId },
    data: {
      completed,
      completedAt: completed ? new Date() : null
    }
  })

  revalidatePath('/tasks')
}

// 删除下一步事项
export async function deleteNextStep(stepId: string) {
  await prisma.nextStep.delete({
    where: { id: stepId }
  })

  revalidatePath('/tasks')
}

// 添加完成产出
export async function createDeliverable(
  taskId: string,
  type: string,
  title: string,
  description?: string,
  filePath?: string
) {
  await prisma.deliverable.create({
    data: {
      taskId,
      type: type as any,
      title,
      description: description || null,
      filePath: filePath || null
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}

// 验证完成产出
export async function verifyDeliverable(deliverableId: string) {
  await prisma.deliverable.update({
    where: { id: deliverableId },
    data: {
      verified: true,
      verifiedAt: new Date()
    }
  })

  revalidatePath('/tasks')
}

// 删除完成产出
export async function deleteDeliverable(deliverableId: string) {
  await prisma.deliverable.delete({
    where: { id: deliverableId }
  })

  revalidatePath('/tasks')
}

// 添加任务备注
export async function addComment(taskId: string, content: string) {
  await prisma.comment.create({
    data: {
      taskId,
      content
    }
  })

  revalidatePath(`/tasks/${taskId}`)
}
```

Expected: app/tasks/actions.ts 文件创建

- [ ] **Step 2: 提交 Server Actions**

```bash
git add app/tasks/actions.ts
git commit -m "feat: implement server actions for task management"
```

Expected: Git 提交完成

---

## Task 6: 任务卡片组件

**Files:**
- Create: `~/Desktop/工作项目/task-manager/components/task-card.tsx`

- [ ] **Step 1: 创建任务卡片组件**

创建 `components/task-card.tsx`：

```typescript
'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TaskWithRelations } from '@/types'
import { formatDate, getDaysRemaining, isOverdue } from '@/lib/utils'
import { TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { Calendar, User } from 'lucide-react'
import { updateTaskStatus, updateTaskPriority, deleteTask } from '@/app/tasks/actions'

interface TaskCardProps {
  task: TaskWithRelations
}

export function TaskCard({ task }: TaskCardProps) {
  const statusInfo = TASK_STATUSES.find(s => s.value === task.status)
  const priorityInfo = PRIORITIES.find(p => p.value === task.priority)
  const daysRemaining = getDaysRemaining(task.dueDate)
  const overdue = isOverdue(task.dueDate)

  const handleStatusChange = (newStatus: string) => {
    updateTaskStatus(task.id, newStatus)
  }

  const handlePriorityChange = (newPriority: string) => {
    updateTaskPriority(task.id, newPriority)
  }

  const handleDelete = () => {
    if (confirm('确定要删除这个任务吗？')) {
      deleteTask(task.id)
    }
  }

  return (
    <Link href={`/tasks/${task.id}`}>
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-lg text-gray-900 flex-1">{task.title}</h3>
          <div className="flex gap-2 ml-2">
            <Badge className={statusInfo?.color}>{statusInfo?.label}</Badge>
            <div className={`w-3 h-3 rounded-full ${priorityInfo?.color}`} title={priorityInfo?.label} />
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{task.assignee || '未分配'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span className={overdue ? 'text-red-600 font-semibold' : ''}>
              {daysRemaining !== null
                ? (overdue ? `已逾期 ${Math.abs(daysRemaining)} 天` : `剩 ${daysRemaining} 天`)
                : '无截止日期'}
            </span>
          </div>
          <span className="text-xs">{task.department.name}</span>
        </div>

        {task.nextSteps.length > 0 && (
          <div className="border-t pt-3 mt-3">
            <p className="text-xs text-gray-500 mb-2">
              下一步: {task.nextSteps.filter(s => !s.completed).length} / {task.nextSteps.length}
            </p>
            <div className="space-y-1">
              {task.nextSteps.slice(0, 2).map((step) => (
                <div key={step.id} className="text-xs flex items-center gap-2">
                  <span className={step.completed ? 'text-green-600' : 'text-gray-400'}>
                    {step.completed ? '✓' : '○'}
                  </span>
                  <span className={step.completed ? 'line-through text-gray-400' : ''}>
                    {step.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Link>
  )
}
```

Expected: components/task-card.tsx 文件创建

- [ ] **Step 2: 提交任务卡片组件**

```bash
git add components/task-card.tsx
git commit -m "feat: add task card component"
```

Expected: Git 提交完成

---

## Task 7: 任务看板页面

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/tasks/page.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/task-board.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/task-filters.tsx`

- [ ] **Step 1: 创建筛选组件**

创建 `components/task-filters.tsx`：

```typescript
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Select } from '@/components/ui/select'
import { DEPARTMENTS, TASK_STATUSES, PRIORITIES } from '@/lib/constants'

export function TaskFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`/tasks?${params.toString()}`)
  }

  return (
    <div className="flex gap-4 mb-6">
      <select
        className="border rounded px-3 py-2 text-sm"
        onChange={(e) => updateFilter('department', e.target.value)}
        value={searchParams.get('department') || ''}
      >
        <option value="">全部部门</option>
        {DEPARTMENTS.map((dept) => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>

      <select
        className="border rounded px-3 py-2 text-sm"
        onChange={(e) => updateFilter('status', e.target.value)}
        value={searchParams.get('status') || ''}
      >
        <option value="">全部状态</option>
        {TASK_STATUSES.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>

      <select
        className="border rounded px-3 py-2 text-sm"
        onChange={(e) => updateFilter('priority', e.target.value)}
        value={searchParams.get('priority') || ''}
      >
        <option value="">全部优先级</option>
        {PRIORITIES.map((priority) => (
          <option key={priority.value} value={priority.value}>
            {priority.label}
          </option>
        ))}
      </select>

      {(searchParams.toString() && (
        <button
          onClick={() => router.push('/tasks')}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          清除筛选
        </button>
      ))}
    </div>
  )
}
```

Expected: components/task-filters.tsx 文件创建

- [ ] **Step 2: 创建任务看板组件**

创建 `components/task-board.tsx`：

```typescript
'use client'

import { TaskWithRelations } from '@/types'
import { TaskCard } from './task-card'
import { TASK_STATUSES } from '@/lib/constants'

interface TaskBoardProps {
  tasks: TaskWithRelations[]
}

export function TaskBoard({ tasks }: TaskBoardProps) {
  const statuses = TASK_STATUSES.filter(s => s.value !== 'CANCELLED')

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statuses.map((status) => {
        const statusTasks = tasks.filter(t => t.status === status.value)
        return (
          <div key={status.value} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-700">{status.label}</h2>
              <span className="text-sm text-gray-500">{statusTasks.length}</span>
            </div>
            <div className="space-y-3">
              {statusTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
              {statusTasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">暂无任务</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
```

Expected: components/task-board.tsx 文件创建

- [ ] **Step 3: 创建任务看板页面**

创建 `app/tasks/page.tsx`：

```typescript
import { prisma } from '@/lib/prisma'
import { TaskBoard } from '@/components/task-board'
import { TaskFilters } from '@/components/task-filters'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function TasksPage({
  searchParams
}: {
  searchParams: { department?: string; status?: string; priority?: string }
}) {
  const where: any = {}

  if (searchParams.department) {
    where.department = { name: searchParams.department }
  }

  if (searchParams.status) {
    where.status = searchParams.status
  }

  if (searchParams.priority) {
    where.priority = searchParams.priority
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      department: true,
      nextSteps: {
        orderBy: { order: 'asc' }
      },
      deliverables: true,
      tags: true
    },
    orderBy: [
      { priority: 'desc' },
      { dueDate: 'asc' }
    ]
  })

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">工作事项看板</h1>
        <Link href="/tasks/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            创建任务
          </Button>
        </Link>
      </div>

      <TaskFilters />
      <TaskBoard tasks={tasks} />
    </div>
  )
}
```

Expected: app/tasks/page.tsx 文件创建

- [ ] **Step 4: 提交看板功能**

```bash
git add components/task-board.tsx components/task-filters.tsx app/tasks/page.tsx
git commit -m "feat: implement task board with filters"
```

Expected: Git 提交完成

---

## Task 8: 创建任务页面

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/tasks/new/page.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/create-task-dialog.tsx`

- [ ] **Step 1: 创建创建任务对话框组件**

创建 `components/create-task-dialog.tsx`：

```typescript
'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createTask } from '@/app/tasks/actions'
import { useRouter } from 'next/navigation'
import { DEPARTMENTS, PRIORITIES, REMINDER_OPTIONS } from '@/lib/constants'

interface CreateTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTaskDialog({ open, onOpenChange }: CreateTaskDialogProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    try {
      await createTask(formData)
      onOpenChange(false)
    } catch (error) {
      alert(error instanceof Error ? error.message : '创建失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>创建新任务</DialogTitle>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">任务标题 *</Label>
            <Input
              id="title"
              name="title"
              placeholder="输入任务标题"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">任务描述</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="输入任务描述（可选）"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departmentId">部门 *</Label>
              <select
                id="departmentId"
                name="departmentId"
                className="w-full border rounded px-3 py-2"
                required
              >
                <option value="">选择部门</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="assignee">负责人</Label>
              <Input
                id="assignee"
                name="assignee"
                placeholder="负责人姓名"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dueDate">截止日期</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
              />
            </div>

            <div>
              <Label htmlFor="priority">优先级</Label>
              <select
                id="priority"
                name="priority"
                className="w-full border rounded px-3 py-2"
                defaultValue="MEDIUM"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label htmlFor="reminderDays">提前提醒</Label>
            <select
              id="reminderDays"
              name="reminderDays"
              className="w-full border rounded px-3 py-2"
            >
              <option value="">不提醒</option>
              {REMINDER_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '创建中...' : '创建任务'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

Expected: components/create-task-dialog.tsx 文件创建

- [ ] **Step 2: 创建创建任务页面**

创建 `app/tasks/new/page.tsx`：

```typescript
import { redirect } from 'next/navigation'
import CreateTaskDialog from '@/components/create-task-dialog'

export default function NewTaskPage() {
  // 这是一个重定向页面，实际对话框在看板页面触发
  redirect('/tasks')
}
```

Expected: app/tasks/new/page.tsx 文件创建（这里只是为了路由完整，实际创建功能在看板页面）

- [ ] **Step 3: 更新任务看板页面，添加创建按钮**

修改 `app/tasks/page.tsx`，在顶部添加创建对话框：

```typescript
// 在文件顶部添加导入
import { CreateTaskDialog } from '@/components/create-task-dialog'
import { useState } from 'react'

// 在组件内部添加状态
const [createDialogOpen, setCreateDialogOpen] = useState(false)

// 在创建按钮处改为
<Button onClick={() => setCreateDialogOpen(true)}>
  <Plus className="w-4 h-4 mr-2" />
  创建任务
</Button>

// 在 return 的最后添加
<CreateTaskDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
```

Expected: app/tasks/page.tsx 更新

- [ ] **Step 4: 提交创建任务功能**

```bash
git add app/tasks/new/page.tsx components/create-task-dialog.tsx
git commit -m "feat: add create task dialog"
```

Expected: Git 提交完成

---

## Task 9: 任务详情页面

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/tasks/[id]/page.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/task-detail.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/next-steps-list.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/deliverables-list.tsx`

- [ ] **Step 1: 创建下一步事项列表组件**

创建 `components/next-steps-list.tsx`：

```typescript
'use client'

import { NextStep } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Check, Trash2, Plus } from 'lucide-react'
import { createNextStep, toggleNextStep, deleteNextStep } from '@/app/tasks/actions'
import { useState } from 'react'

interface NextStepsListProps {
  taskId: string
  steps: NextStep[]
}

export function NextStepsList({ taskId, steps }: NextStepsListProps) {
  const [newStep, setNewStep] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  async function handleAddStep(e: React.FormEvent) {
    e.preventDefault()
    if (!newStep.trim()) return

    setIsAdding(true)
    try {
      await createNextStep(taskId, newStep)
      setNewStep('')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">下一步事项</h3>

      <form onSubmit={handleAddStep} className="flex gap-2">
        <Input
          value={newStep}
          onChange={(e) => setNewStep(e.target.value)}
          placeholder="添加下一步事项..."
          disabled={isAdding}
        />
        <Button type="submit" size="sm" disabled={isAdding || !newStep.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </form>

      <div className="space-y-2">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
            <button
              onClick={() => toggleNextStep(step.id, !step.completed)}
              className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                step.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
              }`}
            >
              {step.completed && <Check className="w-3 h-3 text-white" />}
            </button>
            <span className={`flex-1 ${step.completed ? 'line-through text-gray-400' : ''}`}>
              {step.description}
            </span>
            <button
              onClick={() => {
                if (confirm('确定删除？')) deleteNextStep(step.id)
              }}
              className="text-gray-400 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

Expected: components/next-steps-list.tsx 文件创建

- [ ] **Step 2: 创建完成产出列表组件**

创建 `components/deliverables-list.tsx`：

```typescript
'use client'

import { Deliverable } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Check, Trash2, Plus, FileText } from 'lucide-react'
import { createDeliverable, verifyDeliverable, deleteDeliverable } from '@/app/tasks/actions'
import { useState } from 'react'
import { DELIVERABLE_TYPES } from '@/lib/constants'

interface DeliverablesListProps {
  taskId: string
  deliverables: Deliverable[]
}

export function DeliverablesList({ taskId, deliverables }: DeliverablesListProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  async function handleAddDeliverable(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    setIsAdding(true)
    try {
      await createDeliverable(
        taskId,
        formData.get('type') as string,
        formData.get('title') as string,
        formData.get('description') as string,
        formData.get('filePath') as string
      )
      setShowAddForm(false)
      ;(e.target as HTMLFormElement).reset()
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">完成产出</h3>
        <Button size="sm" variant="outline" onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-1" />
          添加产出
        </Button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddDeliverable} className="space-y-3 p-4 bg-gray-50 rounded">
          <select name="type" className="w-full border rounded px-3 py-2" required>
            <option value="">选择类型</option>
            {DELIVERABLE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <Input name="title" placeholder="产出标题" required />
          <Textarea name="description" placeholder="详细描述（可选）" rows={2} />
          <Input name="filePath" placeholder="文件路径或链接（可选）" />

          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isAdding}>
              {isAdding ? '添加中...' : '添加'}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setShowAddForm(false)}>
              取消
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {deliverables.map((d) => (
          <div key={d.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
            <FileText className="w-4 h-4 text-gray-400" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{d.title}</span>
                <Badge variant="outline">{DELIVERABLE_TYPES.find(t => t.value === d.type)?.label}</Badge>
                {d.verified && (
                  <Badge className="bg-green-100 text-green-800">已验证</Badge>
                )}
              </div>
              {d.description && (
                <p className="text-sm text-gray-500 mt-1">{d.description}</p>
              )}
              {d.filePath && (
                <a
                  href={d.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  查看文件
                </a>
              )}
            </div>
            {!d.verified && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => verifyDeliverable(d.id)}
              >
                <Check className="w-3 h-3 mr-1" />
                验证
              </Button>
            )}
            <button
              onClick={() => {
                if (confirm('确定删除？')) deleteDeliverable(d.id)
              }}
              className="text-gray-400 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

Expected: components/deliverables-list.tsx 文件创建

- [ ] **Step 3: 创建任务详情组件**

创建 `components/task-detail.tsx`：

```typescript
import { TaskWithRelations } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, getDaysRemaining, isOverdue } from '@/lib/utils'
import { TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { Calendar, User } from 'lucide-react'
import { NextStepsList } from './next-steps-list'
import { DeliverablesList } from './deliverables-list'
import { updateTaskStatus, deleteTask } from '@/app/tasks/actions'
import Link from 'next/link'

interface TaskDetailProps {
  task: TaskWithRelations
}

export function TaskDetail({ task }: TaskDetailProps) {
  const statusInfo = TASK_STATUSES.find(s => s.value === task.status)
  const priorityInfo = PRIORITIES.find(p => p.value === task.priority)
  const daysRemaining = getDaysRemaining(task.dueDate)

  const availableStatuses = TASK_STATUSES.filter(s => s.value !== task.status)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{task.title}</h1>
          <div className="flex items-center gap-3">
            <Badge className={statusInfo?.color}>{statusInfo?.label}</Badge>
            <div className={`w-3 h-3 rounded-full ${priorityInfo?.color}`} title={priorityInfo?.label} />
            <span className="text-sm text-gray-500">{task.department.name}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/tasks">
            <Button variant="outline">返回</Button>
          </Link>
          <Button
            variant="destructive"
            onClick={() => {
              if (confirm('确定要删除这个任务吗？')) {
                deleteTask(task.id)
              }
            }}
          >
            删除
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="bg-gray-50 p-4 rounded">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <User className="w-4 h-4" />
            <span>负责人</span>
          </div>
          <p className="font-medium">{task.assignee || '未分配'}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span>截止日期</span>
          </div>
          <p className={`font-medium ${isOverdue(task.dueDate) ? 'text-red-600' : ''}`}>
            {task.dueDate ? formatDate(task.dueDate) : '未设置'}
            {daysRemaining !== null && !isOverdue(task.dueDate) && (
              <span className="text-sm text-gray-500 ml-2">（剩 {daysRemaining} 天）</span>
            )}
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded">
          <div className="text-sm text-gray-600 mb-1">状态</div>
          <select
            value={task.status}
            onChange={(e) => updateTaskStatus(task.id, e.target.value)}
            className="w-full border rounded px-2 py-1 text-sm"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {task.description && (
        <div className="mb-8">
          <h2 className="font-semibold text-gray-900 mb-2">描述</h2>
          <p className="text-gray-700">{task.description}</p>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <NextStepsList taskId={task.id} steps={task.nextSteps} />
        </div>

        <div>
          <DeliverablesList taskId={task.id} deliverables={task.deliverables} />
        </div>
      </div>
    </div>
  )
}
```

Expected: components/task-detail.tsx 文件创建

- [ ] **Step 4: 创建任务详情页面**

创建 `app/tasks/[id]/page.tsx`：

```typescript
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { TaskDetail } from '@/components/task-detail'

export default async function TaskDetailPage({
  params
}: {
  params: { id: string }
}) {
  const task = await prisma.task.findUnique({
    where: { id: params.id },
    include: {
      department: true,
      nextSteps: {
        orderBy: { order: 'asc' }
      },
      deliverables: true,
      tags: true,
      comments: {
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  if (!task) {
    notFound()
  }

  return (
    <div className="container mx-auto p-6">
      <TaskDetail task={task} />
    </div>
  )
}
```

Expected: app/tasks/[id]/page.tsx 文件创建

- [ ] **Step 5: 提交任务详情功能**

```bash
git add app/tasks/[id]/page.tsx components/task-detail.tsx components/next-steps-list.tsx components/deliverables-list.tsx
git commit -m "feat: implement task detail page with next steps and deliverables"
```

Expected: Git 提交完成

---

## Task 10: 数据看板页面

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/dashboard/page.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/stats-card.tsx`
- Create: `~/Desktop/工作项目/task-manager/components/urgent-tasks.tsx`

- [ ] **Step 1: 创建统计卡片组件**

创建 `components/stats-card.tsx`：

```typescript
import { Card } from '@/components/ui/card'

interface StatsCardProps {
  title: string
  count: number
  color?: string
}

export function StatsCard({ title, count, color = 'bg-blue-500' }: StatsCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{count}</p>
        </div>
        <div className={`w-12 h-12 rounded-full ${color} opacity-20`} />
      </div>
    </Card>
  )
}
```

Expected: components/stats-card.tsx 文件创建

- [ ] **Step 2: 创建紧急任务组件**

创建 `components/urgent-tasks.tsx`：

```typescript
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { TaskWithRelations } from '@/types'
import { formatDate, getDaysRemaining } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

interface UrgentTasksProps {
  tasks: TaskWithRelations[]
}

export function UrgentTasks({ tasks }: UrgentTasksProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-5 h-5 text-orange-600" />
        <h3 className="font-semibold text-gray-900">即将逾期（3天内）</h3>
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">暂无紧急任务</p>
        ) : (
          tasks.map((task) => {
            const daysRemaining = getDaysRemaining(task.dueDate)
            return (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <div className="p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{task.title}</p>
                      <p className="text-sm text-gray-500">
                        {task.assignee} · {task.department.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-orange-600">
                        {daysRemaining !== null && daysRemaining >= 0
                          ? `剩 ${daysRemaining} 天`
                          : '已逾期'}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(task.dueDate)}</p>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>
    </Card>
  )
}
```

Expected: components/urgent-tasks.tsx 文件创建

- [ ] **Step 3: 创建长期未更新组件**

创建 `components/stale-tasks.tsx`：

```typescript
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { TaskWithRelations } from '@/types'
import { formatRelativeTime } from '@/lib/utils'
import { Clock } from 'lucide-react'

interface StaleTasksProps {
  tasks: TaskWithRelations[]
}

export function StaleTasks({ tasks }: StaleTasksProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-yellow-600" />
        <h3 className="font-semibold text-gray-900">长期未更新（超过7天）</h3>
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">暂无</p>
        ) : (
          tasks.map((task) => (
            <Link key={task.id} href={`/tasks/${task.id}`}>
              <div className="p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-500">
                      {task.assignee} · {task.department.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-yellow-600">
                      {formatRelativeTime(task.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </Card>
  )
}
```

Expected: components/stale-tasks.tsx 文件创建

- [ ] **Step 4: 创建数据看板页面**

创建 `app/dashboard/page.tsx`：

```typescript
import { prisma } from '@/lib/prisma'
import { StatsCard } from '@/components/stats-card'
import { UrgentTasks } from '@/components/urgent-tasks'
import { StaleTasks } from '@/components/stale-tasks'

export default async function DashboardPage() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const threeDaysFromNow = new Date(today)
  threeDaysFromNow.setDate(today.getDate() + 3)

  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 7)

  const [
    pendingCount,
    inProgressCount,
    waitingCount,
    completedThisWeek,
    urgentTasks,
    staleTasks
  ] = await Promise.all([
    prisma.task.count({ where: { status: 'PENDING' } }),
    prisma.task.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { status: 'AWAITING' } }),
    prisma.task.count({
      where: {
        status: 'COMPLETED',
        completedAt: { gte: sevenDaysAgo }
      }
    }),
    prisma.task.findMany({
      where: {
        dueDate: { lte: threeDaysFromNow },
        status: { notIn: ['COMPLETED', 'CANCELLED'] }
      },
      include: { department: true },
      orderBy: { dueDate: 'asc' },
      take: 5
    }),
    prisma.task.findMany({
      where: {
        updatedAt: { lt: sevenDaysAgo },
        status: { notIn: ['COMPLETED', 'CANCELLED'] }
      },
      include: { department: true },
      orderBy: { updatedAt: 'asc' },
      take: 5
    })
  ])

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">工作概览</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard title="待处理" count={pendingCount} color="bg-gray-500" />
        <StatsCard title="进行中" count={inProgressCount} color="bg-blue-500" />
        <StatsCard title="等待中" count={waitingCount} color="bg-yellow-500" />
        <StatsCard title="本周完成" count={completedThisWeek} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UrgentTasks tasks={urgentTasks} />
        <StaleTasks tasks={staleTasks} />
      </div>
    </div>
  )
}
```

Expected: app/dashboard/page.tsx 文件创建

- [ ] **Step 5: 提交数据看板功能**

```bash
git add app/dashboard/page.tsx components/stats-card.tsx components/urgent-tasks.tsx components/stale-tasks.tsx
git commit -m "feat: implement dashboard with statistics and urgent tasks"
```

Expected: Git 提交完成

---

## Task 11: 搜索功能

**Files:**
- Create: `~/Desktop/工作项目/task-manager/app/search/page.tsx`
- Create: `~/Desktop/工作项目/task-manager/app/api/search/route.ts`

- [ ] **Step 1: 创建搜索 API**

创建 `app/api/search/route.ts`：

```typescript
import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')
  const department = searchParams.get('department')
  const status = searchParams.get('status')
  const priority = searchParams.get('priority')

  const where: any = {}

  if (query) {
    where.OR = [
      { title: { contains: query } },
      { description: { contains: query } },
      { assignee: { contains: query } }
    ]
  }

  if (department) {
    where.department = { name: department }
  }

  if (status) {
    where.status = status
  }

  if (priority) {
    where.priority = priority
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      department: true,
      nextSteps: {
        orderBy: { order: 'asc' }
      },
      deliverables: true,
      tags: true
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json({ tasks })
}
```

Expected: app/api/search/route.ts 文件创建

- [ ] **Step 2: 创建搜索页面**

创建 `app/search/page.tsx`：

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { TaskCard } from '@/components/task-card'
import { TaskWithRelations } from '@/types'
import { DEPARTMENTS, TASK_STATUSES, PRIORITIES } from '@/lib/constants'
import { Search } from 'lucide-react'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [tasks, setTasks] = useState<TaskWithRelations[]>([])
  const [isSearching, setIsSearching] = useState(false)

  async function handleSearch() {
    setIsSearching(true)
    try {
      const params = new URLSearchParams()
      if (query) params.set('q', query)
      if (department) params.set('department', department)
      if (status) params.set('status', status)
      if (priority) params.set('priority', priority)

      const response = await fetch(`/api/search?${params.toString()}`)
      const data = await response.json()
      setTasks(data.tasks)
    } finally {
      setIsSearching(false)
    }
  }

  function handleClear() {
    setQuery('')
    setDepartment('')
    setStatus('')
    setPriority('')
    setTasks([])
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">搜索任务</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索任务标题、描述、负责人..."
                className="pl-10"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">全部部门</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">全部状态</option>
            {TASK_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4 mt-4">
          <Button onClick={handleSearch} disabled={isSearching}>
            {isSearching ? '搜索中...' : '搜索'}
          </Button>
          <Button variant="outline" onClick={handleClear}>
            清除
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600">
          找到 <span className="font-semibold">{tasks.length}</span> 个结果
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>

      {tasks.length === 0 && !isSearching && (
        <div className="text-center py-12">
          <p className="text-gray-500">输入关键词进行搜索</p>
        </div>
      )}
    </div>
  )
}
```

Expected: app/search/page.tsx 文件创建

- [ ] **Step 3: 提交搜索功能**

```bash
git add app/search/page.tsx app/api/search/route.ts
git commit -m "feat: implement search functionality"
```

Expected: Git 提交完成

---

## Task 12: 测试和部署

**Files:**
- Create: `~/Desktop/工作项目/task-manager/README.md`
- Create: `~/Desktop/工作项目/task-manager/Dockerfile` (可选)
- Create: `~/Desktop/工作项目/task-manager/docker-compose.yml` (可选)

- [ ] **Step 1: 创建 README 文档**

创建 `README.md`：

```markdown
# 工作事项管理系统

个人工作事项跟踪和管理系统。

## 技术栈

- Next.js 15
- Prisma ORM
- SQLite
- shadcn/ui
- Tailwind CSS
- TypeScript

## 快速开始

### 安装依赖

\`\`\`bash
npm install
\`\`\`

### 初始化数据库

\`\`\`bash
npx prisma migrate dev
npx prisma db seed
\`\`\`

### 启动开发服务器

\`\`\`bash
npm run dev
\`\`\`

访问 http://localhost:3000

## 主要功能

- ✅ 任务看板（拖拽式状态管理）
- ✅ 任务详情（下一步事项、完成产出）
- ✅ 搜索和筛选
- ✅ 数据看板
- ✅ 提醒系统（基础版）

## 部署

### 本地生产构建

\`\`\`bash
npm run build
npm start
\`\`\`

### 使用 PM2

\`\`\`bash
npm install -g pm2
pm2 start npm --name "task-manager" -- start
pm2 save
pm2 startup
\`\`\`

### Docker（可选）

\`\`\`bash
docker-compose up -d
\`\`\`

## 数据备份

\`\`\`bash
# 备份
cp prisma/task_manager.db backups/task_manager-\$(date +%Y%m%d).db

# 恢复
cp backups/task_manager-20260514.db prisma/task_manager.db
\`\`\`

## 开发

### 添加新功能

1. 修改 \`prisma/schema.prisma\`
2. 运行 \`npx prisma migrate dev --name feature_name\`
3. 实现 Server Actions
4. 创建页面和组件

### 代码规范

- 使用 TypeScript
- 遵循 ESLint 配置
- 提交前运行 \`npm run lint\`

## License

MIT
```

Expected: README.md 文件创建

- [ ] **Step 2: 测试应用**

```bash
# 启动开发服务器
npm run dev
```

Expected: 应用启动，可以访问 http://localhost:3000

- [ ] **Step 3: 验证核心功能**

手动测试以下功能：
1. 访问 http://localhost:3000/tasks - 应该显示任务看板
2. 点击"创建任务" - 应该弹出创建对话框
3. 创建一个新任务 - 应该在看板上显示
4. 点击任务卡片 - 应该跳转到详情页
5. 在详情页添加下一步事项和完成产出 - 应该正常保存
6. 访问 http://localhost:3000/dashboard - 应该显示统计信息
7. 访问 http://localhost:3000/search - 应该可以搜索任务

Expected: 所有功能正常工作

- [ ] **Step 4: 构建生产版本**

```bash
npm run build
```

Expected: 构建成功，无错误

- [ ] **Step 5: 提交所有更改**

```bash
git add .
git commit -m "docs: add README and complete MVP implementation"
```

Expected: Git 提交完成

---

## 完成检查清单

在宣布完成之前，请确保：

- [ ] 所有任务都已完成
- [ ] 应用可以正常启动
- [ ] 核心功能（创建、查看、编辑、删除任务）正常工作
- [ ] 数据库迁移和种子数据已执行
- [ ] README 文档完整
- [ ] 生产构建成功

---

## 后续增强（可选）

以下功能可以在 MVP 完成后添加：

- [ ] 浏览器通知提醒
- [ ] 深色模式
- [ ] 数据导入/导出
- [ ] 标签管理
- [ ] 任务拖拽排序
- [ ] 移动端优化
- [ ] 键盘快捷键
- [ ] 完成趋势图表

---

## 故障排查

### Prisma 客户端错误

确保使用单例模式（\`lib/prisma.ts\`）

### 数据库锁定

SQLite 不支持高并发写入，确保只有一个写入进程

### 提醒功能不工作

检查定时任务是否运行，或改用 Next.js API Routes + 轮询

---

**实施计划版本**: 1.0
**创建日期**: 2026-05-14
**预计完成时间**: 1-2 天（MVP版本）
