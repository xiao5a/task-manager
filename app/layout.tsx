import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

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
      <body className="font-sans antialiased">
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
                <Link href="/settings" className="text-gray-700 hover:text-gray-900 transition-colors">
                  设置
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
