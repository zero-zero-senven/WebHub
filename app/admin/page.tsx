import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/db/supabase/server"

import { AdminDashboard } from "@/components/admin/dashboard"
import { AdminSidebar } from "@/components/admin/sidebar"

export default async function AdminPage() {
  const supabase = createClient()
  
  // 检查用户是否已登录
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    redirect("/login")
  }
  
  // 检查用户是否有管理员权限
  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single()
    
  if (!userData || userData.role !== "admin") {
    redirect("/")
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <AdminSidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              网站聚合管理后台
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              管理网站收录、分类和用户
            </p>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto p-6">
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          }>
            <AdminDashboard />
          </Suspense>
        </main>
      </div>
    </div>
  )
}