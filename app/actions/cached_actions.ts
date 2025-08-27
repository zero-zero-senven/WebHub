"use server"

import "server-only"
import { unstable_cache } from "next/cache"
import { createClient } from "@/db/supabase/server"

type FilterData = {
  categories: string[]
  labels: string[]
  tags: string[]
}

async function getFilters(): Promise<FilterData> {
  const db = createClient()
  
  // 从website_categories表获取分类
  const { data: categoriesData, error: categoriesError } = await db
    .from("website_categories")
    .select("name")
    .eq("is_active", true)

  // 从websites表获取所有使用的标签
  const { data: labelsData, error: labelsError } = await db
    .from("websites")
    .select("labels")
    .eq("status", "approved")
    .eq("is_active", true)

  const { data: tagsData, error: tagsError } = await db
    .from("websites")
    .select("tags")
    .eq("status", "approved")
    .eq("is_active", true)

  if (categoriesError || labelsError || tagsError) {
    console.error(
      "Error fetching filters:",
      categoriesError,
      labelsError,
      tagsError
    )
    return { categories: [], labels: [], tags: [] }
  }

  const unique = (array: string[]) => [...new Set(array)]

  // 处理分类
  const categories = categoriesData
    ? unique(
        categoriesData.map((item: { name: string }) => item.name).filter(Boolean)
      )
    : []

  // 处理labels数组字段
  const allLabels: string[] = []
  if (labelsData) {
    labelsData.forEach((item: { labels: string[] | null }) => {
      if (item.labels && Array.isArray(item.labels)) {
        allLabels.push(...item.labels)
      }
    })
  }
  const labels = unique(allLabels.filter(Boolean))

  // 处理tags数组字段
  const allTags: string[] = []
  if (tagsData) {
    tagsData.forEach((item: { tags: string[] | null }) => {
      if (item.tags && Array.isArray(item.tags)) {
        allTags.push(...item.tags)
      }
    })
  }
  const tags = unique(allTags.filter(Boolean))

  return { categories, labels, tags }
}

export const getCachedFilters = unstable_cache(
  async (): Promise<FilterData> => {
    // 这里不能使用createClient，因为它在内部使用了cookies()
    // 在开发环境中返回默认值
    console.log('Using cached mock filters - Supabase not configured')
    return { 
      categories: ['工具软件', '学习资源', '娱乐游戏', '生活服务', '商业办公'], 
      labels: ['热门', '推荐', '免费', '付费', '中文'], 
      tags: ['AI', '设计', '开发', '学习', '效率'] 
    }
  },
  ["website-filters"],
  { tags: [`website_filters`], revalidate: 9000 }
)
