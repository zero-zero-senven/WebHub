"use client"

import { useState, useEffect } from "react"
import { 
  Globe, 
  Users, 
  Eye, 
  TrendingUp, 
  Clock, 
  Star,
  AlertCircle,
  CheckCircle
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

// 模拟数据，实际应该从API获取
const dashboardData = {
  totalWebsites: 1248,
  totalUsers: 892,
  totalViews: 45623,
  pendingReviews: 23,
  approvedToday: 12,
  rejectedToday: 3,
  topCategories: [
    { name: "开发工具", count: 245, percentage: 19.6 },
    { name: "设计资源", count: 187, percentage: 15.0 },
    { name: "学习教育", count: 156, percentage: 12.5 },
    { name: "办公效率", count: 134, percentage: 10.7 },
    { name: "娱乐休闲", count: 98, percentage: 7.8 }
  ],
  recentSubmissions: [
    {
      id: "1",
      name: "AI设计助手",
      submitter: "张三",
      category: "设计资源",
      status: "pending",
      submittedAt: "2小时前"
    },
    {
      id: "2", 
      name: "代码格式化工具",
      submitter: "李四",
      category: "开发工具",
      status: "approved",
      submittedAt: "4小时前"
    },
    {
      id: "3",
      name: "在线思维导图",
      submitter: "王五",
      category: "办公效率", 
      status: "pending",
      submittedAt: "6小时前"
    }
  ]
}

export function AdminDashboard() {
  const [data, setData] = useState(dashboardData)

  const statCards = [
    {
      title: "总网站数",
      value: data.totalWebsites.toLocaleString(),
      icon: Globe,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12 今日新增"
    },
    {
      title: "总用户数",
      value: data.totalUsers.toLocaleString(),
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
      change: "+5 今日新增"
    },
    {
      title: "总访问量",
      value: data.totalViews.toLocaleString(),
      icon: Eye,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      change: "+1.2k 今日"
    },
    {
      title: "待审核",
      value: data.pendingReviews.toString(),
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      change: "需要处理"
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">待审核</Badge>
      case "approved":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">已通过</Badge>
      case "rejected":
        return <Badge variant="secondary" className="bg-red-100 text-red-800">已拒绝</Badge>
      default:
        return <Badge variant="outline">未知</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {stat.change}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 分类统计 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              热门分类
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topCategories.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {category.name}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {category.count}
                      </span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 最近提交 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              最近提交
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentSubmissions.map((submission) => (
                <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {submission.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      由 {submission.submitter} 提交 · {submission.category} · {submission.submittedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(submission.status)}
                    {submission.status === "pending" && (
                      <Button size="sm" variant="outline">
                        审核
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 快速操作 */}
      <Card>
        <CardHeader>
          <CardTitle>快速操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-20 flex flex-col items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              <span>处理待审核</span>
              <Badge variant="secondary">{data.pendingReviews}</Badge>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center gap-2">
              <Star className="w-6 h-6" />
              <span>设置精选</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center gap-2">
              <CheckCircle className="w-6 h-6" />
              <span>批量操作</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}