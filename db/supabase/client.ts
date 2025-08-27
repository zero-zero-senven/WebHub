import { createBrowserClient } from "@supabase/ssr"

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  // 如果环境变量无效，返回一个模拟客户端
  if (!supabaseUrl || !supabaseAnonKey || 
      supabaseUrl.includes('placeholder') || 
      supabaseUrl === 'your-supabase-url') {
    console.warn('Supabase not configured - using mock client')
    
    // 创建链式查询模拟
    const createMockQuery = () => {
      const mockQuery = {
        select: () => mockQuery,
        eq: () => mockQuery,
        or: () => mockQuery,
        contains: () => mockQuery,
        order: () => mockQuery,
        limit: () => mockQuery,
        then: (resolve: any) => resolve({ data: [], error: null })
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
  
  return createBrowserClient(
    supabaseUrl,
    supabaseAnonKey
  )
}
