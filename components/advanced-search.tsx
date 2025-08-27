"use client"

import React, { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  Tag, 
  Globe, 
  Languages, 
  Star,
  DollarSign,
  Lock,
  Calendar
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { WEBSITE_TYPES, LANGUAGES, COUNTRIES } from "@/lib/types"

interface FilterOption {
  label: string
  value: string
  count?: number
  icon?: React.ReactNode
  color?: string
}

interface AdvancedSearchProps {
  categories?: FilterOption[]
  tags?: FilterOption[]
  labels?: FilterOption[]
  onSearch?: (filters: SearchFilters) => void
}

interface SearchFilters {
  search?: string
  categories?: string[]
  tags?: string[]
  labels?: string[]
  website_types?: string[]
  languages?: string[]
  countries?: string[]
  is_free?: boolean
  requires_login?: boolean
  is_featured?: boolean
  sort?: string
  order?: 'asc' | 'desc'
}

export function AdvancedSearch({
  categories = [],
  tags = [],
  labels = [],
  onSearch
}: AdvancedSearchProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // 从URL参数初始化筛选状态
  const [filters, setFilters] = useState<SearchFilters>({
    search: searchParams.get('search') || '',
    categories: searchParams.getAll('category'),
    tags: searchParams.getAll('tag'),
    labels: searchParams.getAll('label'),
    website_types: searchParams.getAll('type'),
    languages: searchParams.getAll('language'),
    countries: searchParams.getAll('country'),
    is_free: searchParams.get('free') === 'true',
    requires_login: searchParams.get('login') === 'true',
    is_featured: searchParams.get('featured') === 'true',
    sort: searchParams.get('sort') || 'view_count',
    order: (searchParams.get('order') as 'asc' | 'desc') || 'desc'
  })

  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters }
    setFilters(updatedFilters)
    
    if (onSearch) {
      onSearch(updatedFilters)
    } else {
      // 更新URL
      const params = new URLSearchParams()
      
      Object.entries(updatedFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && value !== false) {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v))
          } else {
            params.set(key, value.toString())
          }
        }
      })
      
      router.push(`/?${params.toString()}`)
    }
  }

  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      search: '',
      categories: [],
      tags: [],
      labels: [],
      website_types: [],
      languages: [],
      countries: [],
      is_free: false,
      requires_login: false,
      is_featured: false,
      sort: 'view_count',
      order: 'desc'
    }
    setFilters(clearedFilters)
    
    if (onSearch) {
      onSearch(clearedFilters)
    } else {
      router.push('/')
    }
  }

  const toggleArrayFilter = (key: keyof SearchFilters, value: string) => {
    const currentArray = (filters[key] as string[]) || []
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value]
    
    updateFilters({ [key]: newArray })
  }

  const hasActiveFilters = () => {
    return filters.search ||
           (filters.categories && filters.categories.length > 0) ||
           (filters.tags && filters.tags.length > 0) ||
           (filters.labels && filters.labels.length > 0) ||
           (filters.website_types && filters.website_types.length > 0) ||
           (filters.languages && filters.languages.length > 0) ||
           (filters.countries && filters.countries.length > 0) ||
           filters.is_free ||
           filters.requires_login ||
           filters.is_featured
  }

  return (
    <div className="w-full space-y-4">
      {/* 主搜索栏 */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="搜索网站、工具、资源..."
            value={filters.search || ''}
            onChange={(e) => updateFilters({ search: e.target.value })}
            className="pl-10 pr-4 h-10"
          />
        </div>
        
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant={hasActiveFilters() ? "default" : "outline"} 
              className="h-10 px-4"
            >
              <Filter className="h-4 w-4 mr-2" />
              筛选
              {hasActiveFilters() && (
                <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
                  {[
                    ...(filters.categories || []),
                    ...(filters.tags || []),
                    ...(filters.labels || []),
                    ...(filters.website_types || []),
                    ...(filters.languages || []),
                    ...(filters.countries || [])
                  ].length + 
                  (filters.is_free ? 1 : 0) +
                  (filters.requires_login ? 1 : 0) +
                  (filters.is_featured ? 1 : 0)}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          
          <PopoverContent className="w-96 p-4" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">高级筛选</h4>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFilters}
                  className="h-auto p-1 text-muted-foreground hover:text-foreground"
                >
                  清除所有
                </Button>
              </div>
              
              <Separator />
              
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {/* 分类筛选 */}
                  {categories.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Tag className="h-4 w-4" />
                        分类
                      </Label>
                      <div className="mt-2 space-y-2">
                        {categories.slice(0, 10).map((category) => (
                          <div key={category.value} className="flex items-center space-x-2">
                            <Checkbox
                              id={`cat-${category.value}`}
                              checked={filters.categories?.includes(category.value) || false}
                              onCheckedChange={() => toggleArrayFilter('categories', category.value)}
                            />
                            <Label 
                              htmlFor={`cat-${category.value}`}
                              className="text-sm cursor-pointer flex-1 flex items-center justify-between"
                            >
                              <span>{category.label}</span>
                              {category.count && (
                                <Badge variant="secondary" className="text-xs">
                                  {category.count}
                                </Badge>
                              )}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <Separator />
                  
                  {/* 网站类型 */}
                  <div>
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      网站类型
                    </Label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {Object.entries(WEBSITE_TYPES).map(([key, label]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`type-${key}`}
                            checked={filters.website_types?.includes(key) || false}
                            onCheckedChange={() => toggleArrayFilter('website_types', key)}
                          />
                          <Label htmlFor={`type-${key}`} className="text-sm cursor-pointer">
                            {label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {/* 语言筛选 */}
                  <div>
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Languages className="h-4 w-4" />
                      语言
                    </Label>
                    <div className="mt-2 space-y-2">
                      {Object.entries(LANGUAGES).slice(0, 6).map(([key, label]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`lang-${key}`}
                            checked={filters.languages?.includes(key) || false}
                            onCheckedChange={() => toggleArrayFilter('languages', key)}
                          />
                          <Label htmlFor={`lang-${key}`} className="text-sm cursor-pointer">
                            {label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {/* 特性筛选 */}
                  <div>
                    <Label className="text-sm font-medium">特性</Label>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="featured"
                          checked={filters.is_featured || false}
                          onCheckedChange={(checked) => updateFilters({ is_featured: checked as boolean })}
                        />
                        <Label htmlFor="featured" className="text-sm cursor-pointer flex items-center gap-2">
                          <Star className="h-3 w-3" />
                          精选推荐
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="free"
                          checked={filters.is_free || false}
                          onCheckedChange={(checked) => updateFilters({ is_free: checked as boolean })}
                        />
                        <Label htmlFor="free" className="text-sm cursor-pointer flex items-center gap-2">
                          <DollarSign className="h-3 w-3" />
                          免费使用
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="no-login"
                          checked={filters.requires_login === false}
                          onCheckedChange={(checked) => updateFilters({ requires_login: !checked })}
                        />
                        <Label htmlFor="no-login" className="text-sm cursor-pointer flex items-center gap-2">
                          <Lock className="h-3 w-3" />
                          无需登录
                        </Label>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {/* 排序 */}
                  <div>
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      排序方式
                    </Label>
                    <div className="mt-2 flex gap-2">
                      <Select
                        value={filters.sort}
                        onValueChange={(value) => updateFilters({ sort: value })}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="view_count">按热度</SelectItem>
                          <SelectItem value="created_at">按时间</SelectItem>
                          <SelectItem value="website_name">按名称</SelectItem>
                          <SelectItem value="rating">按评分</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Select
                        value={filters.order}
                        onValueChange={(value: 'asc' | 'desc') => updateFilters({ order: value })}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="desc">降序</SelectItem>
                          <SelectItem value="asc">升序</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      
      {/* 活跃筛选器显示 */}
      {hasActiveFilters() && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge variant="secondary" className="gap-1">
              搜索: {filters.search}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto w-auto p-0 hover:bg-transparent"
                onClick={() => updateFilters({ search: '' })}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          
          {filters.categories?.map((category) => (
            <Badge key={category} variant="secondary" className="gap-1">
              {category}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto w-auto p-0 hover:bg-transparent"
                onClick={() => toggleArrayFilter('categories', category)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
          
          {filters.website_types?.map((type) => (
            <Badge key={type} variant="secondary" className="gap-1">
              {WEBSITE_TYPES[type as keyof typeof WEBSITE_TYPES]}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto w-auto p-0 hover:bg-transparent"
                onClick={() => toggleArrayFilter('website_types', type)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
          
          {filters.is_featured && (
            <Badge variant="secondary" className="gap-1">
              精选推荐
              <Button
                variant="ghost"
                size="sm"
                className="h-auto w-auto p-0 hover:bg-transparent"
                onClick={() => updateFilters({ is_featured: false })}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          
          {filters.is_free && (
            <Badge variant="secondary" className="gap-1">
              免费
              <Button
                variant="ghost"
                size="sm"
                className="h-auto w-auto p-0 hover:bg-transparent"
                onClick={() => updateFilters({ is_free: false })}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}