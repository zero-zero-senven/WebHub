import "./globals.css"
import { ReactNode } from "react"
import localFont from "next/font/local"

import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

import { ThemeProvider } from "./providers"

export const fontSans = localFont({
  src: "../fonts/haskoy.ttf",
  variable: "--font-sans",
})

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000"

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "WebHub - 优质网站聚合平台",
  description:
    "发现优质网站，提升工作效率。WebHub 收录工具、设计、学习等各类精品网站，为您提供最佳的网站导航体验。",
  keywords:
    "WebHub, 网站导航, 网站聚合, 优质网站, 工具网站, 设计资源, 学习资源, 网站收录",
  structuredData: {
    "@context": "http://schema.org",
    "@type": "WebSite",
    name: "WebHub",
    url: "https://www.webhub.site/",
    description:
      "优质网站聚合平台，为用户提供精选的网站导航服务。",
  },
  socialMediaTags: {
    "og:title": "WebHub - 优质网站聚合平台",
    "og:description":
      "发现优质网站，提升工作效率。WebHub 收录工具、设计、学习等各类精品网站。",
    "twitter:card": "summary_large_image",
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fontSans.variable} font-sans  `}>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <main className="bg-[#FAFAFA] dark:bg-background  text-foreground flex flex-col justify-center items-center w-full pt-13">
              <div className=" w-full ">{children}</div>
            </main>
          </TooltipProvider>
          <Toaster richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
