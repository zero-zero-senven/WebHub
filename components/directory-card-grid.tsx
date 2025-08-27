"use client"

import React, { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Website } from "@/lib/types"

import { cn } from "@/lib/utils"

import { WebsiteCard } from "./directory-product-card"

export interface SEOCardGridProps {
  sortedData: Website[]
  filteredFeaturedData: Website[] | null
  children?: React.ReactNode
}

export const ResourceCardGrid: React.FC<SEOCardGridProps> = ({
  sortedData,
  children,
}) => {
  const pathname = usePathname()
  return (
    <div className="flex flex-col md:items-start gap-4 overflow-hidden pb-4 md:mx-4 mx-0 md:ml-[12rem] lg:ml-[12rem] relative">
      <div
        className={cn(
          " px-4",
          pathname.includes("/websites")
            ? "md:p-4 md:gap-3"
            : "bg-white p-4 gap-3 dark:bg-[#1E1E1E] rounded-[2rem] shadow-[0_0_0_1px_rgba(0,0,0,0.1)_inset,0_0.5px_0.5px_rgba(0,0,0,0.05)_inset,0_-0.5px_0.5px_rgba(0,0,0,0.05)_inset,0_1px_2px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.06)_inset,0_0.5px_0.5px_rgba(255,255,255,0.1)_inset,0_-0.5px_0.5px_rgba(255,255,255,0.1)_inset,0_0.5px_1px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.4)]"
        )}
      >
        {children}
      </div>

      <div
        className={cn(
          " p-4 w-full",
          pathname.includes("/websites")
            ? ""
            : "bg-white dark:bg-[#1E1E1E] rounded-[2rem] shadow-[0_0_0_1px_rgba(0,0,0,0.1)_inset,0_0.5px_0.5px_rgba(0,0,0,0.05)_inset,0_-0.5px_0.5px_rgba(0,0,0,0.05)_inset,0_1px_2px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.06)_inset,0_0.5px_0.5px_rgba(255,255,255,0.1)_inset,0_-0.5px_0.5px_rgba(255,255,255,0.1)_inset,0_0.5px_1px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.4)]"
        )}
      >
        <Suspense fallback={<div>加载中...</div>}>
          <div className="relative">
            <TailwindMasonryGrid filteredData={sortedData} />
          </div>
        </Suspense>
      </div>
    </div>
  )
}

interface TailwindMasonryGridProps {
  filteredData: Website[]
}

const TailwindMasonryGrid: React.FC<TailwindMasonryGridProps> = ({
  filteredData,
}) => {
  return (
    <div className="flex justify-center w-full">
      <div className="gap-4 w-full ">
        <div className="columns-1 lg:columns-2 xl:columns-3 2xl:columns-4 3xl:columns-4 space-y-3 w-full  ">
          {filteredData &&
            filteredData.map((data, index) => (
              <div key={`${index}-${data.id}`} className="">
                <WebsiteCard data={data} order={index} />
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}

export const FeaturedGrid: React.FC<{ featuredData: Website[] }> = ({
  featuredData,
}) => {
  return (
    <div className="w-full mx-auto max-w-7xl bg-gradient-to-br from-blue-50/40 to-purple-50/40 dark:from-neutral-950/40 dark:to-blue-950/40 border border-dashed border-blue-200/50 dark:border-blue-800/30 py-4 px-4 rounded-2xl">
      <h3 className="text-lg font-bold text-center mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        🌟 精选推荐
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {featuredData.map((data, index) => (
          <WebsiteCard trim={true} data={data} order={index} key={`featured-${data.id}-${index}`} />
        ))}
      </div>
    </div>
  )
}

export const EmptyFeaturedGrid = () => {
  // 为聚合网站定制的示例数据
  const emptyData: Partial<Website>[] = [
    {
      id: "demo-1",
      website_name: "网站导航",
      website_slogan: "发现优质网站，提升工作效率",
      website_url: "https://example.com",
      website_description: "欢迎提交你发现的优质网站，让更多人发现和使用。",
      logo_url: "/ad-placeholder-metrics.png",
      tags: ["推荐"],
      labels: ["示例"],
      category: "工具",
      is_featured: true,
      view_count: 0,
      click_count: 0,
      status: "approved" as const,
      is_active: true,
      created_at: "2024-01-01T00:00:00.000Z",
    },
    {
      id: "demo-2",
      website_name: "提交你的网站",
      website_slogan: "分享好网站，让世界更美好",
      website_url: "https://example.com",
      website_description: "点击上方的“提交网站”按钮，分享你发现的优质网站。",
      logo_url: "/ad-placeholder-1.png",
      tags: ["分享"],
      labels: ["示例"],
      category: "社区",
      is_featured: true,
      view_count: 0,
      click_count: 0,
      status: "approved" as const,
      is_active: true,
      created_at: "2024-01-01T00:00:00.000Z",
    },
    {
      id: "demo-3",
      website_name: "智能分类",
      website_slogan: "自动分类，轻松管理",
      website_url: "https://example.com",
      website_description: "系统会自动为你的网站进行分类和打标签，方便用户查找。",
      logo_url: "/ad-placeholder-tags.png",
      tags: ["智能"],
      labels: ["示例"],
      category: "技术",
      is_featured: true,
      view_count: 0,
      click_count: 0,
      status: "approved" as const,
      is_active: true,
      created_at: "2024-01-01T00:00:00.000Z",
    },
  ]

  return (
    <div className="w-full mx-auto max-w-7xl bg-gradient-to-br from-gray-50/60 to-blue-50/60 dark:from-neutral-950/40 dark:to-blue-950/40 border border-dashed border-gray-300/50 dark:border-gray-600/30 py-4 px-4 rounded-[1.9rem]">
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-1">
          🚀 开始使用
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          提交你的网站，建设更好的互联网
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {emptyData.map((data, index) => (
          <Link
            href="/submit"
            key={`demo-${index}-${data.website_name}`}
            className="md:py-0 hover:scale-105 transition-transform duration-200"
          >
            <WebsiteCard trim={true} data={data as Website} order={index} />
          </Link>
        ))}
      </div>
    </div>
  )
}
