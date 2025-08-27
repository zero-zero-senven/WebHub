"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  Star, 
  Globe,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react"
import { Website } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface WebsiteManagementProps {
  websites: Website[]
}

export function WebsiteManagement({ websites }: WebsiteManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedWebsites, setSelectedWebsites] = useState<string[]>([])

  // 筛选网站
  const filteredWebsites = websites.filter(website => {
    const matchesSearch = 
      website.website_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      website.website_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      website.category?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || website.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            待审核
          </Badge>
        )
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            已通过
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            已拒绝
          </Badge>
        )
      case "inactive":
        return (
          <Badge variant="outline">
            已停用
          </Badge>
        )
      default:
        return <Badge variant="outline">未知</Badge>
    }
  }

  const handleApprove = (websiteId: string) => {
    // TODO: 实现审核通过逻辑
    console.log("Approve website:", websiteId)
  }

  const handleReject = (websiteId: string) => {
    // TODO: 实现审核拒绝逻辑
    console.log("Reject website:", websiteId)
  }

  const handleDelete = (websiteId: string) => {
    // TODO: 实现删除逻辑
    console.log("Delete website:", websiteId)
  }

  const handleSetFeatured = (websiteId: string, featured: boolean) => {
    // TODO: 实现设置精选逻辑
    console.log("Set featured:", websiteId, featured)
  }

  const pendingCount = websites.filter(w => w.status === "pending").length
  const approvedCount = websites.filter(w => w.status === "approved").length
  const rejectedCount = websites.filter(w => w.status === "rejected").length

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总网站数</p>
                <p className="text-2xl font-bold">{websites.length}</p>
              </div>
              <Globe className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">待审核</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已通过</p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已拒绝</p>
                <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索和筛选 */}
      <Card>
        <CardHeader>
          <CardTitle>网站列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="搜索网站名称、描述或分类..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="inactive">已停用</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              更多筛选
            </Button>
          </div>

          {/* 网站表格 */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">选择</TableHead>
                  <TableHead>网站信息</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>访问量</TableHead>
                  <TableHead>提交时间</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWebsites.map((website) => (
                  <TableRow key={website.id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedWebsites.includes(website.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedWebsites([...selectedWebsites, website.id])
                          } else {
                            setSelectedWebsites(selectedWebsites.filter(id => id !== website.id))
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {website.logo_url ? (
                          <img 
                            src={website.logo_url} 
                            alt={website.website_name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Globe className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {website.website_name}
                            {website.is_featured && (
                              <Star className="w-4 h-4 text-yellow-500 inline ml-1" />
                            )}
                          </h4>
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {website.website_description}
                          </p>
                          <a 
                            href={website.website_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline"
                          >
                            {website.website_url}
                          </a>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {website.category && (
                        <Badge variant="outline">{website.category}</Badge>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      {getStatusBadge(website.status)}
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span>{website.view_count}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <span className="text-sm text-gray-500">
                        {new Date(website.created_at).toLocaleDateString('zh-CN')}
                      </span>
                    </TableCell>
                    
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => window.open(website.website_url, '_blank')}>
                            <Eye className="w-4 h-4 mr-2" />
                            查看网站
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            编辑信息
                          </DropdownMenuItem>
                          
                          {website.status === "pending" && (
                            <>
                              <DropdownMenuItem onClick={() => handleApprove(website.id)}>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                审核通过
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleReject(website.id)}>
                                <XCircle className="w-4 h-4 mr-2" />
                                审核拒绝
                              </DropdownMenuItem>
                            </>
                          )}
                          
                          <DropdownMenuItem 
                            onClick={() => handleSetFeatured(website.id, !website.is_featured)}
                          >
                            <Star className="w-4 h-4 mr-2" />
                            {website.is_featured ? "取消精选" : "设为精选"}
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem 
                            onClick={() => handleDelete(website.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredWebsites.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              没有找到符合条件的网站
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}