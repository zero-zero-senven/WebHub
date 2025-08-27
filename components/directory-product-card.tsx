"use client"

import { useOptimistic } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ExternalLink, Tag, Eye, Star, Globe } from "lucide-react"
import { Website } from "@/lib/types"

import { cn } from "@/lib/utils"
import MinimalCard, {
  MinimalCardContent,
  MinimalCardDescription,
  MinimalCardFooter,
  MinimalCardImage,
  MinimalCardTitle,
} from "@/components/cult/minimal-card"
import { Badge } from "@/components/ui/badge"
import { incrementWebsiteViewCount } from "@/app/actions/website"

export const getBasePath = (url: string) => {
  // 检查空值和无效URL
  if (!url || url === '#' || url === '' || url.length < 8) {
    return 'example'
  }
  
  try {
    // 确保URL有协议
    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`
    return new URL(normalizedUrl).hostname.replace("www.", "").split(".")[0]
  } catch {
    return 'example'
  }
}

export const getHostname = (url: string): string => {
  // 检查空值和无效URL
  if (!url || url === '#' || url === '' || url.length < 8) {
    return 'example.com'
  }
  
  try {
    // 确保URL有协议
    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`
    const hostname = new URL(normalizedUrl).hostname.replace("www.", "")
    return hostname.length > 25 ? `${hostname.substring(0, 25)}...` : hostname
  } catch (error) {
    console.error("Invalid URL:", error, "for URL:", url)
    return 'example.com'
  }
}

export const WebsiteCard: React.FC<{
  trim?: boolean
  data: Website
  order: any
}> = ({ trim, data, order }) => {
  const [optimisticWebsite, addOptimisticUpdate] = useOptimistic<
    Website,
    Partial<Website>
  >(data, (currentWebsite, newProperties) => {
    return { ...currentWebsite, ...newProperties }
  })

  const handleClick = () => {
    const newViewCount = (optimisticWebsite.view_count || 0) + 1
    addOptimisticUpdate({ view_count: newViewCount })
    incrementWebsiteViewCount(data.id)
  }

  const handleExternalClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    // 直接打开外部链接
    window.open(data.website_url, '_blank', 'noopener,noreferrer')
    handleClick()
  }

  return (
    <motion.div
      key={`website-card-${data.id}-${order}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative break-inside-avoid w-full"
    >
      <Link
        href={`/websites/${data.id}`}
        key={`/websites/${data.id}`}
        className=""
        onClick={handleClick}
      >
        <div className="w-full">
          <MinimalCard
            className={cn(
              optimisticWebsite.view_count > 100
                ? "text-neutral-900 hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 hover:border-blue-200"
                : "hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50",
              "w-full transition-all duration-200 hover:shadow-md"
            )}
          >
            {data.logo_url ? (
              <MinimalCardImage 
                alt={data.website_name} 
                src={data.logo_url}
                className="rounded-lg object-cover"
              />
            ) : (
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg mb-3">
                <Globe className="w-6 h-6 text-blue-600" />
              </div>
            )}

            <div className="flex items-start justify-between mb-2">
              <MinimalCardTitle
                className={cn(
                  "font-semibold mb-0.5 text-lg",
                  optimisticWebsite.view_count > 50 ? "text-blue-800" : "text-gray-800"
                )}
              >
                {data.website_name.substring(0, 30)}
                {data.website_name.length > 30 && "..."}
              </MinimalCardTitle>
              
              {data.is_featured && (
                <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                  <Star className="w-3 h-3 mr-1" />
                  推荐
                </Badge>
              )}
            </div>

            {data.website_slogan && (
              <p className="text-sm text-blue-600 font-medium mb-2">
                {data.website_slogan}
              </p>
            )}

            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs leading-3 mb-2 text-neutral-500 flex items-center"
            >
              <Globe className="w-3 h-3 mr-1" />
              {getHostname(data.website_url)}
            </motion.p>

            <MinimalCardDescription
              className={cn(
                "text-sm leading-relaxed",
                optimisticWebsite.view_count > 50 ? "text-neutral-700" : "text-neutral-600"
              )}
            >
              {trim ? `${data.website_description.slice(0, 100)}...` : data.website_description}
            </MinimalCardDescription>

            {/* 标签和分类 */}
            <div className="mt-3 mb-4">
              {data.category && (
                <Badge variant="outline" className="text-xs mr-2 mb-1">
                  {data.category}
                </Badge>
              )}
              {data.tags && data.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs mr-1 mb-1">
                  {tag}
                </Badge>
              ))}
              {data.is_free && (
                <Badge className="text-xs bg-green-100 text-green-800 mr-1 mb-1">
                  免费
                </Badge>
              )}
            </div>

            <MinimalCardContent />

            <MinimalCardFooter>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3 text-xs text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {optimisticWebsite.view_count || data.view_count || 0}
                  </span>
                  {data.language && data.language !== 'zh-CN' && (
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {data.language}
                    </span>
                  )}
                </div>
                
                <button
                  onClick={handleExternalClick}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors p-2 hover:bg-blue-50 rounded-md"
                  title="直接访问网站"
                >
                  <ExternalLink className="w-3 h-3" />
                  访问
                </button>
              </div>
            </MinimalCardFooter>
          </MinimalCard>
        </div>
      </Link>
    </motion.div>
  )
}
