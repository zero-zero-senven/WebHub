"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ChevronDown, ChevronRight, Folder, FolderOpen } from "lucide-react"
import { WebsiteCategory } from "@/lib/types"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

interface CategoryTreeProps {
  categories: WebsiteCategory[]
  onCategorySelect?: (category: string) => void
  selectedCategory?: string
  showWebsiteCount?: boolean
  compact?: boolean
}

export function CategoryTree({
  categories,
  onCategorySelect,
  selectedCategory,
  showWebsiteCount = false,
  compact = false
}: CategoryTreeProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  )
  const router = useRouter()
  const searchParams = useSearchParams()

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const handleCategoryClick = (categoryName: string) => {
    if (onCategorySelect) {
      onCategorySelect(categoryName)
    } else {
      // 更新URL参数
      const params = new URLSearchParams(searchParams.toString())
      if (selectedCategory === categoryName) {
        params.delete('category')
      } else {
        params.set('category', categoryName)
      }
      params.delete('page') // 重置页码
      router.push(`/?${params.toString()}`)
    }
  }

  const renderCategory = (category: WebsiteCategory, level: number = 0) => {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedCategories.has(category.id)
    const isSelected = selectedCategory === category.name

    return (
      <div key={category.id} className="w-full">
        <Collapsible open={isExpanded} onOpenChange={() => toggleExpanded(category.id)}>
          <div className="flex items-center w-full">
            {hasChildren && !compact && (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-transparent"
                  style={{ marginLeft: `${level * 12}px` }}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                </Button>
              </CollapsibleTrigger>
            )}
            
            <Button
              variant="ghost"
              onClick={() => handleCategoryClick(category.name)}
              className={cn(
                "flex-1 justify-start h-auto py-2 px-2 text-sm font-normal hover:bg-accent/50 transition-colors",
                isSelected && "bg-primary/10 text-primary font-medium border-r-2 border-primary",
                compact && "py-1 px-1 text-xs",
                !hasChildren && !compact && { marginLeft: `${(level + 1) * 16}px` }
              )}
              style={{ 
                marginLeft: hasChildren || compact ? `${level * 12}px` : `${(level + 1) * 16}px` 
              }}
            >
              <div className="flex items-center gap-2 w-full">
                {category.icon ? (
                  <span className="text-base flex-shrink-0">{category.icon}</span>
                ) : (
                  <div className="w-4 h-4 flex-shrink-0">
                    {hasChildren ? (
                      isExpanded ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />
                    ) : (
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: category.color || '#6366f1' }}
                      />
                    )}
                  </div>
                )}
                
                <span className="flex-1 text-left truncate">
                  {category.name}
                </span>
                
                {showWebsiteCount && category.website_count !== undefined && (
                  <Badge 
                    variant="secondary" 
                    className={cn(
                      "ml-auto text-xs",
                      compact && "text-[10px] px-1 py-0"
                    )}
                  >
                    {category.website_count}
                  </Badge>
                )}
              </div>
            </Button>
          </div>

          {hasChildren && (
            <CollapsibleContent className="space-y-0">
              {category.children!.map(child => renderCategory(child, level + 1))}
            </CollapsibleContent>
          )}
        </Collapsible>
      </div>
    )
  }

  return (
    <div className={cn("space-y-1", compact && "space-y-0")}>
      {categories.map(category => renderCategory(category))}
    </div>
  )
}

// 分类标签云组件
interface CategoryTagCloudProps {
  categories: Array<{
    category: string
    count: number
    color?: string
    icon?: string
  }>
  onCategorySelect?: (category: string) => void
  selectedCategory?: string
  maxTags?: number
}

export function CategoryTagCloud({
  categories,
  onCategorySelect,
  selectedCategory,
  maxTags = 20
}: CategoryTagCloudProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const handleCategoryClick = (categoryName: string) => {
    if (onCategorySelect) {
      onCategorySelect(categoryName)
    } else {
      const params = new URLSearchParams(searchParams.toString())
      if (selectedCategory === categoryName) {
        params.delete('category')
      } else {
        params.set('category', categoryName)
      }
      params.delete('page')
      router.push(`/?${params.toString()}`)
    }
  }

  // 计算标签大小（基于网站数量）
  const maxCount = Math.max(...categories.map(c => c.count))
  const minCount = Math.min(...categories.map(c => c.count))
  
  const getTagSize = (count: number) => {
    if (maxCount === minCount) return "text-sm"
    const ratio = (count - minCount) / (maxCount - minCount)
    if (ratio > 0.8) return "text-lg font-semibold"
    if (ratio > 0.6) return "text-base font-medium"
    if (ratio > 0.4) return "text-sm font-medium"
    return "text-sm"
  }

  return (
    <div className="flex flex-wrap gap-2">
      {categories.slice(0, maxTags).map(({ category, count, color, icon }, index) => {
        const isSelected = selectedCategory === category
        return (
          <Button
            key={`${category}-${index}`}
            variant={isSelected ? "default" : "outline"}
            size="sm"
            onClick={() => handleCategoryClick(category)}
            className={cn(
              "transition-all duration-200 hover:scale-105",
              getTagSize(count),
              isSelected && "shadow-md"
            )}
            style={{
              borderColor: color,
              backgroundColor: isSelected ? color : undefined,
            }}
          >
            {icon && <span className="mr-1">{icon}</span>}
            {category}
            <Badge 
              variant="secondary" 
              className="ml-1 text-xs"
            >
              {count}
            </Badge>
          </Button>
        )
      })}
    </div>
  )
}

// 面包屑导航组件
interface CategoryBreadcrumbProps {
  categoryPath: WebsiteCategory[]
  onCategorySelect?: (category: string | null) => void
}

export function CategoryBreadcrumb({
  categoryPath,
  onCategorySelect
}: CategoryBreadcrumbProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleCategoryClick = (category: string | null) => {
    if (onCategorySelect) {
      onCategorySelect(category)
    } else {
      const params = new URLSearchParams(searchParams.toString())
      if (category) {
        params.set('category', category)
      } else {
        params.delete('category')
      }
      params.delete('page')
      router.push(`/?${params.toString()}`)
    }
  }

  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleCategoryClick(null)}
        className="h-auto p-1 text-muted-foreground hover:text-foreground"
      >
        全部
      </Button>
      
      {categoryPath.map((category, index) => (
        <React.Fragment key={category.id}>
          <span>/</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCategoryClick(category.name)}
            className="h-auto p-1 text-muted-foreground hover:text-foreground"
          >
            {category.icon && <span className="mr-1">{category.icon}</span>}
            {category.name}
          </Button>
        </React.Fragment>
      ))}
    </nav>
  )
}