import { cookies } from "next/headers"
import { createServerClient, type CookieOptions } from "@supabase/ssr"

export const createClient = () => {
  const cookieStore = cookies()
  
  // 验证环境变量
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  // 如果环境变量无效，返回一个模拟客户端
  if (!supabaseUrl || !supabaseAnonKey || 
      supabaseUrl.includes('placeholder') || 
      supabaseUrl === 'your-supabase-url') {
    console.warn('Supabase not configured - using mock client')
    
    // 示例网站数据
    const mockWebsites = [
      {
        id: '1',
        website_name: 'GitHub',
        website_url: 'https://github.com',
        website_description: '全球最大的代码托管和协作平台，支持Git版本控制。',
        website_slogan: '让编程协作更简单',
        category: '开发工具',
        tags: ['代码托管', 'Git', '协作'],
        labels: ['热门', '免费'],
        view_count: 1250,
        is_featured: true,
        is_free: true,
        language: 'en',
        status: 'approved',
        is_active: true,
        created_at: '2024-01-01T00:00:00.000Z'
      },
      {
        id: '2',
        website_name: '菜鸟教程',
        website_url: 'https://www.runoob.com',
        website_description: '提供了编程语言的基础技术教程，介绍了HTML、CSS、Javascript等各种编程语言的基础知识。',
        website_slogan: '学的不仅是技术，更是梦想',
        category: '学习资源',
        tags: ['编程教程', '初学者', 'Web开发'],
        labels: ['推荐', '中文', '免费'],
        view_count: 890,
        is_featured: true,
        is_free: true,
        language: 'zh-CN',
        status: 'approved',
        is_active: true,
        created_at: '2024-01-01T00:00:00.000Z'
      },
      {
        id: '3',
        website_name: 'Figma',
        website_url: 'https://www.figma.com',
        website_description: '在线协作设计工具，支持实时协作、原型设计和设计系统管理。',
        website_slogan: '设计协作新纪元',
        category: '设计工具',
        tags: ['UI设计', '协作', '原型'],
        labels: ['热门', '付费'],
        view_count: 756,
        is_featured: false,
        is_free: false,
        language: 'en',
        status: 'approved',
        is_active: true,
        created_at: '2024-01-01T00:00:00.000Z'
      },
      {
        id: '4',
        website_name: 'ChatGPT',
        website_url: 'https://chat.openai.com',
        website_description: 'OpenAI开发的人工智能聊天机器人，可以回答问题、写作、编程等。',
        website_slogan: '人工智能助手',
        category: 'AI工具',
        tags: ['AI', '聊天机器人', '写作助手'],
        labels: ['热门', '付费'],
        view_count: 2100,
        is_featured: true,
        is_free: false,
        language: 'en',
        status: 'approved',
        is_active: true,
        created_at: '2024-01-01T00:00:00.000Z'
      },
      {
        id: '5',
        website_name: '哔哩哔哩',
        website_url: 'https://www.bilibili.com',
        website_description: '中国领先的年轻人文化社区，涵盖视频、游戏、动漫等内容。',
        website_slogan: '哔哩哔哩 (>^_^<) 干杯~~~',
        category: '娱乐视频',
        tags: ['视频', '动漫', '游戏'],
        labels: ['热门', '中文', '免费'],
        view_count: 1680,
        is_featured: true,
        is_free: true,
        language: 'zh-CN',
        status: 'approved',
        is_active: true,
        created_at: '2024-01-01T00:00:00.000Z'
      }
    ]
    
    // 创建链式查询模拟
    const createMockQuery = () => {
      const mockQuery = {
        select: () => mockQuery,
        eq: () => mockQuery,
        or: () => mockQuery,
        contains: () => mockQuery,
        order: () => mockQuery,
        limit: () => mockQuery,
        then: (resolve: any) => resolve({ data: mockWebsites, error: null })
      }
      return mockQuery
    }
    
    return {
      from: () => createMockQuery(),
      rpc: () => Promise.resolve({ data: null, error: null }),
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        signOut: () => Promise.resolve({ error: null }),
      }
    } as any
  }

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options })
          } catch (error) {
            // The `delete` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
