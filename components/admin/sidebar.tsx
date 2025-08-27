"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Home, 
  Globe, 
  FolderTree, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  Shield,
  MessageSquare
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const menuItems = [
  {
    title: "仪表板",
    href: "/admin",
    icon: Home,
    exact: true
  },
  {
    title: "网站管理",
    href: "/admin/websites",
    icon: Globe
  },
  {
    title: "分类管理",
    href: "/admin/categories",
    icon: FolderTree
  },
  {
    title: "用户管理",
    href: "/admin/users",
    icon: Users
  },
  {
    title: "数据统计",
    href: "/admin/analytics",
    icon: BarChart3
  },
  {
    title: "审核队列",
    href: "/admin/review",
    icon: Shield
  },
  {
    title: "反馈建议",
    href: "/admin/feedback",
    icon: MessageSquare
  }
]

export function AdminSidebar() {
  const pathname = usePathname()

  const isActive = (href: string, exact?: boolean) => {
    if (exact) {
      return pathname === href
    }
    return pathname.startsWith(href)
  }

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <Link href="/admin" className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              管理后台
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              网站聚合管理
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start space-x-3 h-11 px-3",
                  isActive(item.href, item.exact)
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 font-medium"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.title}</span>
              </Button>
            </Link>
          )
        })}
      </nav>

      <Separator />

      {/* Settings and Logout */}
      <div className="p-4 space-y-2">
        <Link href="/admin/settings">
          <Button
            variant="ghost"
            className="w-full justify-start space-x-3 h-11 px-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
          >
            <Settings className="w-5 h-5" />
            <span>系统设置</span>
          </Button>
        </Link>
        
        <Link href="/">
          <Button
            variant="ghost"
            className="w-full justify-start space-x-3 h-11 px-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
          >
            <Home className="w-5 h-5" />
            <span>返回首页</span>
          </Button>
        </Link>
        
        <Button
          variant="ghost"
          className="w-full justify-start space-x-3 h-11 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
        >
          <LogOut className="w-5 h-5" />
          <span>退出登录</span>
        </Button>
      </div>
    </div>
  )
}