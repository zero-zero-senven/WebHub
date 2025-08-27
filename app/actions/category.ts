"use server"

import "server-only"
import { cache } from "react"
import { createClient } from "@/db/supabase/server"
import { WebsiteCategory } from "@/lib/types"

export const getCategories = cache(async (includeInactive: boolean = false) => {
  const supabase = createClient()
  
  let query = supabase
    .from("website_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })

  if (!includeInactive) {
    query = query.eq("is_active", true)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching categories:", error)
    return []
  }

  return data || []
})

export async function getCategoryTree(): Promise<WebsiteCategory[]> {
  const categories = await getCategories()
  
  // 构建分类树结构
  const categoryMap = new Map<string, WebsiteCategory>()
  const rootCategories: WebsiteCategory[] = []
  
  // 第一遍：创建映射并初始化 children 数组
  categories.forEach(category => {
    categoryMap.set(category.id, { ...category, children: [] })
  })
  
  // 第二遍：构建父子关系
  categories.forEach(category => {
    const categoryWithChildren = categoryMap.get(category.id)!
    
    if (category.parent_id && categoryMap.has(category.parent_id)) {
      // 有父分类，加入到父分类的 children 中
      const parent = categoryMap.get(category.parent_id)!
      parent.children!.push(categoryWithChildren)
    } else {
      // 顶级分类
      rootCategories.push(categoryWithChildren)
    }
  })
  
  return rootCategories
}

export async function getCategoryById(id: string): Promise<WebsiteCategory | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("website_categories")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single()
    
  if (error) {
    console.error("Error fetching category:", error)
    return null
  }
  
  return data
}

export async function getCategoryByName(name: string): Promise<WebsiteCategory | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("website_categories")
    .select("*")
    .eq("name", name)
    .eq("is_active", true)
    .single()
    
  if (error) {
    console.error("Error fetching category by name:", error)
    return null
  }
  
  return data
}

export async function getSubCategories(parentId: string): Promise<WebsiteCategory[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("website_categories")
    .select("*")
    .eq("parent_id", parentId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    
  if (error) {
    console.error("Error fetching subcategories:", error)
    return []
  }
  
  return data || []
}

export async function createCategory(categoryData: {
  name: string
  name_en?: string
  description?: string
  icon?: string
  color?: string
  parent_id?: string
  sort_order?: number
}): Promise<WebsiteCategory | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("website_categories")
    .insert({
      ...categoryData,
      is_active: true,
      sort_order: categoryData.sort_order || 0
    })
    .select()
    .single()
    
  if (error) {
    console.error("Error creating category:", error)
    return null
  }
  
  return data
}

export async function updateCategory(
  id: string, 
  categoryData: Partial<WebsiteCategory>
): Promise<WebsiteCategory | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("website_categories")
    .update(categoryData)
    .eq("id", id)
    .select()
    .single()
    
  if (error) {
    console.error("Error updating category:", error)
    return null
  }
  
  return data
}

export async function deleteCategory(id: string): Promise<boolean> {
  const supabase = createClient()
  
  // 软删除：设置为非活跃状态
  const { error } = await supabase
    .from("website_categories")
    .update({ is_active: false })
    .eq("id", id)
    
  if (error) {
    console.error("Error deleting category:", error)
    return false
  }
  
  return true
}

export async function getCategoryStats(): Promise<Array<{
  category: string
  count: number
  color?: string
  icon?: string
}>> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from("websites")
    .select("category")
    .eq("status", "approved")
    .eq("is_active", true)
    
  if (error) {
    console.error("Error fetching category stats:", error)
    return []
  }
  
  // 统计每个分类的网站数量
  const categoryCount = new Map<string, number>()
  data.forEach(item => {
    if (item.category) {
      categoryCount.set(item.category, (categoryCount.get(item.category) || 0) + 1)
    }
  })
  
  // 获取分类信息
  const categories = await getCategories()
  const categoryInfo = new Map<string, { color?: string; icon?: string }>()
  categories.forEach(cat => {
    categoryInfo.set(cat.name, { color: cat.color, icon: cat.icon })
  })
  
  // 构建结果数组
  const result = Array.from(categoryCount.entries()).map(([category, count]) => ({
    category,
    count,
    ...categoryInfo.get(category)
  }))
  
  // 按数量降序排序
  return result.sort((a, b) => b.count - a.count)
}