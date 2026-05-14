# 任务管理系统

一个功能完整的任务管理系统，支持任务创建、追踪、协作和状态管理。

## 功能特性

- **任务看板**：直观的卡片式任务展示，支持多种过滤和搜索
- **任务创建**：支持设置部门、负责人、优先级、截止日期等信息
- **任务详情**：查看完整的任务信息，包括交付物和下一步计划
- **状态管理**：任务状态跟踪（待处理、进行中、已完成等）
- **优先级设置**：高、中、低优先级分类
- **部门协作**：支持多部门任务分配和管理
- **搜索过滤**：强大的搜索和过滤功能，快速定位任务
- **响应式设计**：适配各种屏幕尺寸

## 技术栈

- **框架**：[Next.js 16](https://nextjs.org/) - React 应用框架
- **数据库**：[Prisma ORM](https://www.prisma.io/) + SQLite
- **UI 组件**：[shadcn/ui](https://ui.shadcn.com/) + Tailwind CSS
- **语言**：TypeScript
- **日期处理**：date-fns
- **图标**：Lucide React

## 项目结构

```
task-manager/
├── app/                    # Next.js 应用目录
│   ├── tasks/             # 任务相关页面
│   │   ├── page.tsx       # 任务看板页面
│   │   ├── [id]/          # 任务详情页面
│   │   └── actions.ts     # Server Actions
│   └── layout.tsx         # 根布局
├── components/            # React 组件
│   ├── task-board.tsx     # 任务看板组件
│   ├── task-card.tsx      # 任务卡片组件
│   ├── task-detail.tsx    # 任务详情组件
│   ├── task-filters.tsx   # 任务过滤器
│   └── ui/               # shadcn/ui 组件
├── lib/                   # 工具函数
│   ├── prisma.ts         # Prisma 客户端
│   ├── utils.ts          # 通用工具函数
│   └── constants.ts      # 常量定义
├── prisma/               # 数据库配置
│   ├── schema.prisma     # 数据模型
│   └── seed.ts           # 种子数据
└── public/               # 静态资源
```

## 开始使用

### 前置要求

- Node.js 18+ 
- npm 或 yarn 或 pnpm

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd task-manager
```

2. **安装依赖**
```bash
npm install
```

3. **配置数据库**
```bash
# 生成 Prisma 客户端
npx prisma generate

# 创建数据库和表
npx prisma db push

# （可选）填充测试数据
npx prisma db seed
```

4. **启动开发服务器**
```bash
npm run dev
```

5. **访问应用**
打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 数据库模型

### 核心模型

- **Task（任务）**：任务主体信息
- **Department（部门）**：部门信息
- **NextStep（下一步计划）**：任务的下一步行动项
- **Deliverable（交付物）**：任务相关的交付成果
- **Tag（标签）**：任务标签
- **Comment（评论）**：任务评论

### 任务状态

- `PENDING` - 待处理
- `IN_PROGRESS` - 进行中  
- `REVIEW` - 审核中
- `COMPLETED` - 已完成
- `BLOCKED` - 已阻塞

### 优先级

- `HIGH` - 高优先级
- `MEDIUM` - 中优先级
- `LOW` - 低优先级

## 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 运行代码检查
npm run lint

# 数据库相关
npx prisma studio          # 打开数据库管理界面
npx prisma db push         # 同步数据库 schema
npx prisma generate        # 生成 Prisma 客户端
npx prisma db seed         # 填充种子数据
```

## 部署

### Vercel 部署（推荐）

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 配置环境变量：
   ```
   DATABASE_URL=<your-database-url>
   ```
4. 部署完成后，运行数据库迁移：
   ```bash
   npx prisma db push
   ```

### 其他平台

确保平台支持：
- Node.js 18+
- 环境变量配置
- 数据库连接（推荐 PostgreSQL）

## 常见问题

**Q: 数据库迁移失败？**
```bash
# 重新生成 Prisma 客户端
npx prisma generate
# 重置数据库
npx prisma db push --force-reset
```

**Q: 组件样式不正常？**
```bash
# 重新安装依赖
rm -rf node_modules package-lock.json
npm install
```

**Q: 构建失败？**
```bash
# 检查 TypeScript 错误
npx tsc --noEmit
# 检查代码规范
npm run lint
```

## 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交 Issue。