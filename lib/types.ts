// 网站信息类型定义
export interface Website {
  id: string
  created_at: string
  updated_at?: string
  
  // 网站基本信息
  website_name: string              // 网站名称
  website_url: string               // 网站地址
  website_description: string       // 网站描述
  website_slogan?: string           // 网站标语
  logo_url?: string                 // 网站图标
  favicon_url?: string              // 网站favicon
  
  // 分类和标签
  category?: string                 // 主分类
  subcategory?: string              // 子分类
  tags?: string[]                   // 标签数组
  labels?: string[]                 // 标签数组
  
  // 网站属性
  language?: string                 // 网站主要语言
  country?: string                  // 网站所属国家
  is_free?: boolean                 // 是否免费
  requires_login?: boolean          // 是否需要登录
  
  // 统计信息
  view_count: number                // 查看次数
  click_count: number               // 点击次数
  rating?: number                   // 评分 (0-5)
  
  // 状态管理
  status: 'pending' | 'approved' | 'rejected' | 'inactive' // 状态
  is_featured: boolean              // 是否推荐
  is_active: boolean                // 是否激活
  
  // 提交者信息
  submitter_name?: string           // 提交者姓名
  submitter_email?: string          // 提交者邮箱
  submitter_contact?: string        // 联系方式
  user_id?: string                  // 关联用户ID
  
  // 额外信息
  website_type?: string             // 网站类型
  accessibility_features?: string[] // 无障碍功能
  mobile_friendly?: boolean         // 是否移动端友好
}

// 网站分类类型定义
export interface WebsiteCategory {
  id: string
  created_at: string
  
  name: string                      // 分类名称
  name_en?: string                  // 英文名称
  description?: string              // 分类描述
  icon?: string                     // 分类图标
  color: string                     // 分类颜色
  parent_id?: string                // 父分类ID
  sort_order: number                // 排序
  is_active: boolean                // 是否激活
  
  // 关联数据
  children?: WebsiteCategory[]      // 子分类
  website_count?: number            // 该分类下的网站数量
}

// 网站访问记录类型定义
export interface WebsiteVisit {
  id: string
  website_id: string
  visited_at: string
  visitor_ip?: string
  user_agent?: string
  referrer?: string
}

// 筛选器类型定义
export interface WebsiteFilters {
  categories?: string[]
  tags?: string[]
  labels?: string[]
  website_types?: string[]
  languages?: string[]
  countries?: string[]
  is_free?: boolean
  requires_login?: boolean
  is_featured?: boolean
  status?: string[]
}

// 搜索参数类型定义
export interface SearchParams {
  search?: string
  category?: string
  tags?: string[]
  labels?: string[]
  type?: string
  free?: boolean
  featured?: boolean
  page?: number
  limit?: number
  sort?: 'name' | 'created_at' | 'view_count' | 'rating'
  order?: 'asc' | 'desc'
}

// 网站提交表单类型定义
export interface WebsiteSubmission {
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
}

// API响应类型定义
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  total_pages: number
}

// 统计数据类型定义
export interface SiteStats {
  total_websites: number
  approved_websites: number
  pending_websites: number
  total_categories: number
  total_visits: number
  total_users: number
  popular_categories: Array<{
    category: string
    count: number
  }>
  recent_additions: Website[]
  featured_websites: Website[]
}

// 用户类型定义 (扩展Supabase用户)
export interface User {
  id: string
  email?: string
  created_at: string
  updated_at?: string
  
  // 用户资料
  full_name?: string
  avatar_url?: string
  bio?: string
  website?: string
  location?: string
  
  // 用户偏好
  preferred_language?: string
  theme_preference?: 'light' | 'dark' | 'system'
  
  // 用户统计
  submitted_websites?: number
  approved_websites?: number
  
  // 权限
  role?: 'user' | 'admin' | 'moderator'
  is_verified?: boolean
}

// 常量定义
export const WEBSITE_STATUSES = {
  PENDING: 'pending',
  APPROVED: 'approved', 
  REJECTED: 'rejected',
  INACTIVE: 'inactive'
} as const

export const WEBSITE_TYPES = {
  TOOL: 'tool',
  BLOG: 'blog',
  ECOMMERCE: 'ecommerce',
  EDUCATION: 'education',
  ENTERTAINMENT: 'entertainment',
  NEWS: 'news',
  SOCIAL: 'social',
  PORTFOLIO: 'portfolio',
  DOCUMENTATION: 'documentation',
  API: 'api',
  OTHER: 'other'
} as const

export const LANGUAGES = {
  'zh-CN': '简体中文',
  'zh-TW': '繁体中文',
  'en-US': 'English',
  'ja-JP': '日本語',
  'ko-KR': '한국어',
  'es-ES': 'Español',
  'fr-FR': 'Français',
  'de-DE': 'Deutsch',
  'it-IT': 'Italiano',
  'pt-BR': 'Português',
  'ru-RU': 'Русский',
  'ar-SA': 'العربية'
} as const

export const COUNTRIES = {
  'CN': '中国',
  'US': '美国',
  'JP': '日本',
  'KR': '韩国',
  'GB': '英国',
  'DE': '德国',
  'FR': '法国',
  'CA': '加拿大',
  'AU': '澳大利亚',
  'SG': '新加坡',
  'HK': '香港',
  'TW': '台湾',
  'OTHER': '其他'
} as const