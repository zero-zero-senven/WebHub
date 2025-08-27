import { Suspense } from "react"
import { createClient } from "@/db/supabase/server"

import { WebsiteManagement } from "@/components/admin/website-management"
import { AdminSidebar } from "@/components/admin/sidebar"

export default async function WebsitesAdminPage() {
  const supabase = createClient()
  
  // 获取所有网站数据（包括待审核的）
  const { data: websites, error } = await supabase
    .from("websites")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching websites:", error)
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <AdminSidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              网站管理
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              审核、编辑和管理网站收录
            </p>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto p-6">
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          }>
            <WebsiteManagement websites={websites || []} />
          </Suspense>
        </main>
      </div>
    </div>
  )
}