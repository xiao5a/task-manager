const { PrismaClient } = require('@prisma/client')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')

const adapter = new PrismaBetterSqlite3({
  url: './prisma/task_manager.db'
})
const prisma = new PrismaClient({ adapter })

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
