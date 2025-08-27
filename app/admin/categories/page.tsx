import { Suspense } from "react"
import { createClient } from "@/db/supabase/server"

import { CategoryManagement } from "@/components/admin/category-management"
import { AdminSidebar } from "@/components/admin/sidebar"

export default async function CategoriesAdminPage() {
  const supabase = createClient()
  
  // 获取所有分类数据
  const { data: categories, error } = await supabase
    .from("website_categories")
    .select("*")
    .order("sort_order", { ascending: true })

  if (error) {
    console.error("Error fetching categories:", error)
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <AdminSidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              分类管理
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              创建、编辑和管理网站分类
            </p>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto p-6">
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          }>
            <CategoryManagement categories={categories || []} />
          </Suspense>
        </main>
      </div>
    </div>
  )
}