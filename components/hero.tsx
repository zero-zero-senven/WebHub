import React from "react"
import Link from "next/link"
import { PlusIcon, Globe, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import { Button } from "./ui/button"
import { NextIcon, SupabaseIcon } from "./ui/icons"

export function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center md:items-start md:px-2 justify-center gap-2 md:ml-12">
      <div className="flex items-center space-x-2">
        <h1 className="text-5xl font-black text-left bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
          WebHub
        </h1>
        <Badge
          variant="outline"
          className="border border-primary/10 hidden md:block"
        >
          <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse mr-1"></span>
          每日更新
        </Badge>
      </div>
      <div className="flex flex-col items-center md:items-start md:mt-4">
        <Badge className="hidden md:block" variant="default">
          基于 Next.js 构建
        </Badge>
        <div className="flex w-full items-center mt-2 justify-center md:justify-start">
          <NextIcon className="hidden md:block size-4" />
          <span className="mx-2 text-xl font-bold text-left">
            优质网站聚合平台
          </span>
          <SupabaseIcon className="hidden md:block size-4" />
        </div>
        <p className="mt-2 text-center md:text-left text-muted-foreground text-sm md:text-base px-2">
          发现优质网站，提升工作效率。收录<span className="text-blue-500 font-semibold">工具</span>、
          <span className="text-purple-500 font-semibold">设计</span>、
          <span className="text-green-500 font-semibold">学习</span>等各类精品网站
        </p>
      </div>
      <div className="flex mt-4 mb-4 space-x-4">
        <Button variant="secondary" asChild>
          <Link href="/submit" className="flex items-center text-black">
            <PlusIcon className="size-4 mr-1" /> 提交网站
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="#search" className="flex items-center">
            <Search className="size-4 mr-1" />
            开始探索
          </Link>
        </Button>
      </div>
      {children}
    </div>
  )
}
