"use server"

import { SearchParams, PaginatedResponse, Website } from "@/lib/types"

export async function searchWebsites(params: SearchParams): Promise<PaginatedResponse<Website>> {
  const supabase = createClient()
  
  const {
    search,
    category,
    tags = [],
    labels = [],
    type,
    free,
    featured,
    page = 1,
    limit = 20,
    sort = 'view_count',
    order = 'desc'
  } = params

  let query = supabase
    .from("websites")
    .select("*", { count: 'exact' })
    .eq("status", "approved")
    .eq("is_active", true)

  // 搜索条件
  if (search) {
    query = query.or(
      `website_name.ilike.%${search}%,website_description.ilike.%${search}%,website_slogan.ilike.%${search}%`
    )
  }

  // 分类筛选
  if (category) {
    query = query.eq("category", category)
  }

  // 标签筛选
  if (tags.length > 0) {
    query = query.overlaps("tags", tags)
  }

  // 标签筛选
  if (labels.length > 0) {
    query = query.overlaps("labels", labels)
  }

  // 类型筛选
  if (type) {
    query = query.eq("website_type", type)
  }

  // 免费筛选
  if (free !== undefined) {
    query = query.eq("is_free", free)
  }

  // 精选筛选
  if (featured !== undefined) {
    query = query.eq("is_featured", featured)
  }

  // 排序
  const validSorts = ['view_count', 'created_at', 'website_name', 'rating']
  const sortColumn = validSorts.includes(sort) ? sort : 'view_count'
  query = query.order(sortColumn, { ascending: order === 'asc' })

  // 分页
  const offset = (page - 1) * limit
  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error("Error searching websites:", error)
    return {
      data: [],
      total: 0,
      page,
      limit,
      total_pages: 0
    }
  }

  const total = count || 0
  const total_pages = Math.ceil(total / limit)

  return {
    data: data || [],
    total,
    page,
    limit,
    total_pages
  }
}
import { cache } from "react"
import { revalidatePath } from "next/cache"
import { createClient } from "@/db/supabase/server"

export async function getFilters() {
  const db = createClient()
  const { data: categoriesData, error: categoriesError } = await db
    .from("websites")
    .select("category")

  const { data: labelsData, error: labelsError } = await db
    .from("websites")
    .select("labels")

  const { data: tagsData, error: tagsError } = await db
    .from("websites")
    .select("tags")

  if (categoriesError || labelsError || tagsError) {
    console.error(
      "Error fetching filters:",
      categoriesError,
      labelsError,
      tagsError
    )
    return { categories: [], labels: [], tags: [] }
  }

  return {
    categories: categoriesData.map((item) => item.category).filter(Boolean),
    labels: labelsData.map((item) => item.labels).filter(Boolean),
    tags: tagsData.map((item) => item.tags).filter(Boolean),
  }
}

export const getWebsites = cache(
  async (
    searchTerm?: string,
    category?: string,
    label?: string,
    tag?: string,
    website_type?: string,
    language?: string,
    country?: string,
    is_free?: boolean,
    requires_login?: boolean,
    is_featured?: boolean,
    sort: string = 'view_count',
    order: 'asc' | 'desc' = 'desc',
    status: string = 'approved'
  ) => {
    const db = createClient()
    let query = db.from("websites").select("*").eq("status", status).eq("is_active", true)

    // 搜索条件
    if (searchTerm) {
      query = query.or(
        `website_name.ilike.%${searchTerm}%,website_description.ilike.%${searchTerm}%,website_slogan.ilike.%${searchTerm}%,tags.cs.{"${searchTerm}"},labels.cs.{"${searchTerm}"}`
      )
    }

    // 分类筛选
    if (category) {
      query = query.eq("category", category)
    }

    // 标签筛选
    if (label) {
      query = query.contains("labels", [label])
    }

    // 标签筛选
    if (tag) {
      query = query.contains("tags", [tag])
    }

    // 网站类型筛选
    if (website_type) {
      query = query.eq("website_type", website_type)
    }

    // 语言筛选
    if (language) {
      query = query.eq("language", language)
    }

    // 国家筛选
    if (country) {
      query = query.eq("country", country)
    }

    // 免费筛选
    if (is_free !== undefined) {
      query = query.eq("is_free", is_free)
    }

    // 登录要求筛选
    if (requires_login !== undefined) {
      query = query.eq("requires_login", requires_login)
    }

    // 精选筛选
    if (is_featured !== undefined) {
      query = query.eq("is_featured", is_featured)
    }

    // 排序
    const validSortColumns = ['view_count', 'created_at', 'website_name', 'rating', 'click_count']
    const sortColumn = validSortColumns.includes(sort) ? sort : 'view_count'
    const sortOrder = order === 'asc' ? { ascending: true } : { ascending: false }
    
    query = query.order(sortColumn, sortOrder)
    
    // 添加默认的二级排序
    if (sortColumn !== 'created_at') {
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching websites:", error)
      return []
    }

    return data || []
  }
)

export async function getWebsiteById(id?: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("websites")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .eq("is_active", true)
    
  if (error) {
    console.error("Error fetching website:", error)
    return null
  }

  return data?.[0] || null
}

export async function incrementWebsiteViewCount(id: string) {
  const supabase = createClient()

  const { data, error } = await supabase.rpc("increment_website_visit_count", {
    website_id: id,
  })

  if (error) {
    console.error("Error incrementing view count:", error)
  } else {
    console.log("View count incremented:", data)
  }

  revalidatePath("/")
  revalidatePath("/websites")
}

export async function getFeaturedWebsites(limit: number = 6) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("websites")
    .select("*")
    .eq("status", "approved")
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("view_count", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching featured websites:", error)
    return []
  }

  return data || []
}

export async function getWebsitesByCategory(category: string, limit: number = 10) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("websites")
    .select("*")
    .eq("status", "approved")
    .eq("is_active", true)
    .eq("category", category)
    .order("view_count", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching websites by category:", error)
    return []
  }

  return data || []
}

export async function getPopularWebsites(limit: number = 10) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("websites")
    .select("*")
    .eq("status", "approved")
    .eq("is_active", true)
    .order("view_count", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching popular websites:", error)
    return []
  }

  return data || []
}

export async function getRecentWebsites(limit: number = 10) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("websites")
    .select("*")
    .eq("status", "approved")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching recent websites:", error)
    return []
  }

  return data || []
}

export async function submitWebsite(websiteData: {
  website_name: string
  website_url: string
  website_description: string
  website_slogan?: string
  category?: string
  subcategory?: string
  tags?: string[]
  website_type?: string
  language?: string
  country?: string
  is_free?: boolean
  requires_login?: boolean
  submitter_name?: string
  submitter_email?: string
  submitter_contact?: string
}) {
  const supabase = createClient()
  
  // 获取当前用户
  const { data: { user } } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from("websites")
    .insert({
      ...websiteData,
      user_id: user?.id,
      status: "pending", // 新提交的网站需要审核
      is_active: true,
      is_featured: false,
      view_count: 0,
      click_count: 0,
      rating: 0
    })
    .select()

  if (error) {
    console.error("Error submitting website:", error)
    throw new Error("提交网站失败")
  }

  revalidatePath("/")
  return data?.[0]
}