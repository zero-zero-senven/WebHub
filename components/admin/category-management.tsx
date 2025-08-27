"use client"

import { useState } from "react"
import { 
  Plus, 
  Edit, 
  Trash2, 
  FolderTree, 
  Palette,
  MoreVertical,
  ChevronDown,
  ChevronRight
} from "lucide-react"
import { WebsiteCategory } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface CategoryManagementProps {
  categories: WebsiteCategory[]
}

export function CategoryManagement({ categories }: CategoryManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [editingCategory, setEditingCategory] = useState<WebsiteCategory | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // 构建分类树
  const buildCategoryTree = (cats: WebsiteCategory[]): WebsiteCategory[] => {
    const categoryMap = new Map<string, WebsiteCategory>()
    const rootCategories: WebsiteCategory[] = []
    
    // 第一遍：创建映射
    cats.forEach(category => {
      categoryMap.set(category.id, { ...category, children: [] })
    })
    
    // 第二遍：构建树结构
    cats.forEach(category => {
      const categoryWithChildren = categoryMap.get(category.id)!
      
      if (category.parent_id && categoryMap.has(category.parent_id)) {
        const parent = categoryMap.get(category.parent_id)!
        parent.children!.push(categoryWithChildren)
      } else {
        rootCategories.push(categoryWithChildren)
      }
    })
    
    return rootCategories
  }

  const categoryTree = buildCategoryTree(categories)

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const handleEdit = (category: WebsiteCategory) => {
    setEditingCategory(category)
    setIsDialogOpen(true)
  }

  const handleDelete = (categoryId: string) => {
    // TODO: 实现删除逻辑
    console.log("Delete category:", categoryId)
  }

  const handleSave = (categoryData: Partial<WebsiteCategory>) => {
    // TODO: 实现保存逻辑
    console.log("Save category:", categoryData)
    setIsDialogOpen(false)
    setEditingCategory(null)
  }

  const renderCategoryRow = (category: WebsiteCategory, level: number = 0): JSX.Element => {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedCategories.has(category.id)

    return (
      <>
        <TableRow key={category.id}>
          <TableCell>
            <div 
              className="flex items-center gap-2" 
              style={{ paddingLeft: `${level * 20}px` }}
            >
              {hasChildren && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => toggleExpanded(category.id)}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                </Button>
              )}
              
              <div className="flex items-center gap-2">
                {category.icon ? (
                  <span className="text-lg">{category.icon}</span>
                ) : (
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: category.color || '#6366f1' }}
                  />
                )}
                <span className="font-medium">{category.name}</span>
                {category.name_en && (
                  <span className="text-sm text-gray-500">({category.name_en})</span>
                )}
              </div>
            </div>
          </TableCell>
          
          <TableCell>
            <span className="text-sm text-gray-600 max-w-xs truncate block">
              {category.description || "-"}
            </span>
          </TableCell>
          
          <TableCell>
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded border border-gray-200" 
                style={{ backgroundColor: category.color }}
                title={category.color}
              />
              <span className="text-xs text-gray-500 font-mono">
                {category.color}
              </span>
            </div>
          </TableCell>
          
          <TableCell>
            <span className="text-sm">{category.sort_order}</span>
          </TableCell>
          
          <TableCell>
            <Badge variant={category.is_active ? "default" : "secondary"}>
              {category.is_active ? "启用" : "禁用"}
            </Badge>
          </TableCell>
          
          <TableCell>
            <span className="text-sm text-gray-500">
              {category.website_count || 0}
            </span>
          </TableCell>
          
          <TableCell className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEdit(category)}>
                  <Edit className="w-4 h-4 mr-2" />
                  编辑
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Plus className="w-4 h-4 mr-2" />
                  添加子分类
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleDelete(category.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  删除
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>
        
        {hasChildren && isExpanded && 
          category.children!.map(child => renderCategoryRow(child, level + 1))
        }
      </>
    )
  }

  return (
    <div className="space-y-6">
      {/* 统计概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总分类数</p>
                <p className="text-2xl font-bold">{categories.length}</p>
              </div>
              <FolderTree className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">启用分类</p>
                <p className="text-2xl font-bold text-green-600">
                  {categories.filter(c => c.is_active).length}
                </p>
              </div>
              <FolderTree className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">根分类</p>
                <p className="text-2xl font-bold text-purple-600">
                  {categories.filter(c => !c.parent_id).length}
                </p>
              </div>
              <FolderTree className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 分类管理 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>分类列表</CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingCategory(null)}>
                  <Plus className="w-4 h-4 mr-2" />
                  添加分类
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCategory ? "编辑分类" : "添加分类"}
                  </DialogTitle>
                </DialogHeader>
                <CategoryForm 
                  category={editingCategory}
                  onSave={handleSave}
                  onCancel={() => setIsDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="搜索分类名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>分类名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>颜色</TableHead>
                  <TableHead>排序</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>网站数</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryTree.map(category => renderCategoryRow(category))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// 分类表单组件
function CategoryForm({ 
  category, 
  onSave, 
  onCancel 
}: { 
  category: WebsiteCategory | null
  onSave: (data: Partial<WebsiteCategory>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: category?.name || "",
    name_en: category?.name_en || "",
    description: category?.description || "",
    icon: category?.icon || "",
    color: category?.color || "#6366f1",
    sort_order: category?.sort_order || 0,
    is_active: category?.is_active ?? true
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">分类名称</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="请输入分类名称"
          required
        />
      </div>
      
      <div>
        <Label htmlFor="name_en">英文名称</Label>
        <Input
          id="name_en"
          value={formData.name_en}
          onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
          placeholder="请输入英文名称（可选）"
        />
      </div>
      
      <div>
        <Label htmlFor="description">描述</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="请输入分类描述"
          rows={3}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="icon">图标 (Emoji)</Label>
          <Input
            id="icon"
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            placeholder="🔧"
          />
        </div>
        
        <div>
          <Label htmlFor="color">颜色</Label>
          <div className="flex gap-2">
            <Input
              id="color"
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-16 h-9 p-1"
            />
            <Input
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              placeholder="#6366f1"
              className="flex-1"
            />
          </div>
        </div>
      </div>
      
      <div>
        <Label htmlFor="sort_order">排序权重</Label>
        <Input
          id="sort_order"
          type="number"
          value={formData.sort_order}
          onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) })}
          placeholder="0"
        />
      </div>
      
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="rounded border-gray-300"
        />
        <Label htmlFor="is_active">启用此分类</Label>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">
          {category ? "更新" : "创建"}
        </Button>
      </div>
    </form>
  )
}