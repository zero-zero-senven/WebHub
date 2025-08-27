# 网站聚合平台 - PowerShell 部署脚本
# 设置执行策略：Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

param(
    [string]$Action = "deploy",
    [switch]$SkipDeps,
    [switch]$SkipBuild,
    [switch]$Help
)

# 颜色设置
$Colors = @{
    Red = "Red"
    Green = "Green" 
    Yellow = "Yellow"
    Blue = "Blue"
    Cyan = "Cyan"
    Magenta = "Magenta"
}

function Write-ColorText {
    param([string]$Text, [string]$Color = "White")
    Write-Host $Text -ForegroundColor $Color
}

function Write-Step {
    param([string]$Step, [string]$Message)
    Write-ColorText "[$Step] $Message" $Colors.Magenta
}

function Write-Success {
    param([string]$Message)
    Write-ColorText "✓ $Message" $Colors.Green
}

function Write-Warning {
    param([string]$Message)
    Write-ColorText "⚠ $Message" $Colors.Yellow
}

function Write-Error {
    param([string]$Message)
    Write-ColorText "✗ $Message" $Colors.Red
}

function Write-Info {
    param([string]$Message)
    Write-ColorText "ℹ $Message" $Colors.Blue
}

function Show-Help {
    Write-ColorText "网站聚合平台部署脚本" $Colors.Cyan
    Write-Host ""
    Write-Host "用法："
    Write-Host "  .\deploy-windows.ps1 [选项]"
    Write-Host ""
    Write-Host "选项："
    Write-Host "  -Action <action>    执行的操作 (deploy|dev|build|clean)"
    Write-Host "  -SkipDeps          跳过依赖安装"
    Write-Host "  -SkipBuild         跳过项目构建"
    Write-Host "  -Help              显示此帮助信息"
    Write-Host ""
    Write-Host "示例："
    Write-Host "  .\deploy-windows.ps1                 # 完整部署"
    Write-Host "  .\deploy-windows.ps1 -Action dev     # 启动开发服务器"
    Write-Host "  .\deploy-windows.ps1 -Action build   # 仅构建项目"
    Write-Host "  .\deploy-windows.ps1 -SkipDeps       # 跳过依赖安装"
}

function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

function Get-PackageManager {
    if (Test-Command "pnpm") {
        return @{
            Name = "pnpm"
            Install = "pnpm install"
            Build = "pnpm build"
            Dev = "pnpm dev"
            Lint = "pnpm lint"
        }
    } elseif (Test-Command "yarn") {
        return @{
            Name = "yarn"
            Install = "yarn install"
            Build = "yarn build"
            Dev = "yarn dev"
            Lint = "yarn lint"
        }
    } elseif (Test-Command "npm") {
        return @{
            Name = "npm"
            Install = "npm install"
            Build = "npm run build"
            Dev = "npm run dev"
            Lint = "npm run lint"
        }
    } else {
        return $null
    }
}

function Test-Environment {
    Write-Step "1/8" "检查环境依赖..."
    
    # 检查 Node.js
    if (-not (Test-Command "node")) {
        Write-Error "未检测到 Node.js，请先安装 Node.js 18.0.0 或更高版本"
        Write-Host "下载地址: https://nodejs.org/"
        return $false
    }
    
    $nodeVersion = node --version
    Write-Success "Node.js 版本: $nodeVersion"
    
    # 检查 Git
    if (-not (Test-Command "git")) {
        Write-Error "未检测到 Git，请先安装 Git"
        Write-Host "下载地址: https://git-scm.com/"
        return $false
    }
    
    $gitVersion = git --version
    Write-Success "Git 版本: $gitVersion"
    
    return $true
}

function Install-Dependencies {
    param([hashtable]$PkgManager)
    
    if ($SkipDeps) {
        Write-Warning "跳过依赖安装"
        return $true
    }
    
    Write-Step "3/8" "安装项目依赖..."
    
    try {
        Invoke-Expression $PkgManager.Install
        Write-Success "依赖安装完成"
        return $true
    } catch {
        Write-Error "依赖安装失败: $_"
        return $false
    }
}

function Test-EnvConfig {
    Write-Step "4/8" "检查环境配置..."
    
    if (-not (Test-Path ".env.local")) {
        if (Test-Path ".env.example") {
            Copy-Item ".env.example" ".env.local"
            Write-Warning "已创建 .env.local 文件，请配置 Supabase 相关环境变量"
            Write-Host "  编辑文件: .env.local"
            Write-Host "  需要配置:"
            Write-Host "    - NEXT_PUBLIC_SUPABASE_URL"
            Write-Host "    - NEXT_PUBLIC_SUPABASE_ANON_KEY"
            Write-Host "    - SUPABASE_SERVICE_ROLE_KEY"
            Write-Host ""
            
            $openConfig = Read-Host "是否现在打开配置文件? (y/n)"
            if ($openConfig -eq 'y' -or $openConfig -eq 'Y') {
                Start-Process notepad ".env.local"
                Read-Host "请配置完成后按 Enter 键继续"
            }
        } else {
            Write-Error "未找到 .env.example 文件"
            return $false
        }
    } else {
        Write-Success "环境配置文件已存在"
    }
    
    return $true
}

function Build-Project {
    param([hashtable]$PkgManager)
    
    if ($SkipBuild) {
        Write-Warning "跳过项目构建"
        return $true
    }
    
    Write-Step "5/8" "构建项目..."
    
    try {
        Invoke-Expression $PkgManager.Build
        Write-Success "项目构建成功"
        return $true
    } catch {
        Write-Error "项目构建失败: $_"
        Write-Host "请检查环境变量配置和代码是否正确"
        return $false
    }
}

function Manage-Git {
    Write-Step "6/8" "Git 仓库管理..."
    
    if (-not (Test-Path ".git")) {
        Write-Info "初始化 Git 仓库..."
        git init
        git add .
        git commit -m "Initial commit: Website Directory Platform"
        Write-Success "Git 仓库初始化完成"
    } else {
        Write-Success "Git 仓库已存在"
        
        # 检查是否有未提交的更改
        $gitStatus = git status --porcelain
        if ($gitStatus) {
            Write-Warning "检测到未提交的更改"
            $commitChanges = Read-Host "是否提交这些更改? (y/n)"
            if ($commitChanges -eq 'y' -or $commitChanges -eq 'Y') {
                git add .
                $commitMsg = Read-Host "请输入提交信息 (留空使用默认信息)"
                if ([string]::IsNullOrEmpty($commitMsg)) {
                    $commitMsg = "Update: deployment preparation"
                }
                git commit -m $commitMsg
                Write-Success "更改已提交"
            }
        }
    }
}

function Deploy-Options {
    Write-Step "7/8" "部署选项..."
    
    Write-Host "选择部署方式:"
    Write-Host "1. 自动部署到 Vercel"
    Write-Host "2. 生成部署包"
    Write-Host "3. 启动开发服务器"
    Write-Host "4. 跳过部署"
    
    $deployOption = Read-Host "请选择 (1-4)"
    
    switch ($deployOption) {
        "1" {
            Write-Host ""
            Write-Info "部署到 Vercel..."
            
            # 检查 Vercel CLI
            if (-not (Test-Command "vercel")) {
                Write-Warning "未检测到 Vercel CLI，正在安装..."
                npm install -g vercel
            }
            
            Write-Warning "请在浏览器中完成 Vercel 登录，然后返回这里..."
            vercel login
            
            Write-Info "开始部署..."
            try {
                vercel --prod
                Write-Success "部署成功！"
            } catch {
                Write-Error "部署失败，请检查配置"
            }
        }
        "2" {
            Write-Host ""
            Write-Info "生成部署包..."
            if (Test-Path "dist") {
                Remove-Item "dist" -Recurse -Force
            }
            New-Item -ItemType Directory -Path "dist" | Out-Null
            Copy-Item ".next" "dist\" -Recurse
            Copy-Item "public" "dist\" -Recurse
            Copy-Item "package.json" "dist\"
            Copy-Item "next.config.js" "dist\"
            Write-Success "部署包已生成到 dist 目录"
        }
        "3" {
            Write-Host ""
            Write-Success "启动开发服务器..."
            Write-Host "服务器地址: http://localhost:3000"
            Write-Host "管理后台: http://localhost:3000/admin"
            Write-Host "按 Ctrl+C 停止服务器"
            return "dev"
        }
        "4" {
            Write-Warning "跳过部署"
        }
        default {
            Write-Warning "无效选择，跳过部署"
        }
    }
    
    return "complete"
}

function Show-Summary {
    param([hashtable]$PkgManager)
    
    Write-Step "8/8" "部署完成！"
    Write-Host ""
    
    Write-ColorText "====================================================" $Colors.Cyan
    Write-ColorText "                   部署信息总结" $Colors.Cyan
    Write-ColorText "====================================================" $Colors.Cyan
    Write-Host "项目名称: 网站聚合平台"
    Write-Host "技术栈: Next.js 14 + TypeScript + Tailwind CSS"
    Write-Host "包管理器: $($PkgManager.Name)"
    Write-ColorText "构建状态: 成功" $Colors.Green
    Write-Host ""
    Write-Host "后续步骤:"
    Write-Host "1. 配置 Supabase 数据库"
    Write-Host "2. 执行数据库迁移文件"
    Write-Host "3. 创建管理员账户"
    Write-Host "4. 添加初始数据"
    Write-Host ""
    Write-Host "相关文档:"
    Write-Host "- README.md - 项目说明"
    Write-Host "- DEPLOYMENT_GUIDE.md - 详细部署指南"
    Write-Host ""
    Write-Host "常用命令:"
    Write-Host "- 开发服务器: $($PkgManager.Dev)"
    Write-Host "- 构建项目: $($PkgManager.Build)"
    Write-Host "- 类型检查: $($PkgManager.Lint)"
    Write-Host ""
    Write-ColorText "====================================================" $Colors.Cyan
}

function Start-DevServer {
    param([hashtable]$PkgManager)
    
    Write-Success "启动开发服务器..."
    Write-Host "服务器地址: http://localhost:3000"
    Write-Host "管理后台: http://localhost:3000/admin"
    Write-Host "按 Ctrl+C 停止服务器"
    Write-Host ""
    
    try {
        Invoke-Expression $PkgManager.Dev
    } catch {
        Write-Error "启动开发服务器失败: $_"
    }
}

function Clean-Project {
    Write-Info "清理项目..."
    
    $cleanPaths = @("node_modules", ".next", "dist", ".vercel")
    
    foreach ($path in $cleanPaths) {
        if (Test-Path $path) {
            Write-Info "删除 $path..."
            Remove-Item $path -Recurse -Force
        }
    }
    
    Write-Success "项目清理完成"
}

# 主函数
function Main {
    # 显示帮助
    if ($Help) {
        Show-Help
        return
    }
    
    # 清屏并显示标题
    Clear-Host
    Write-ColorText "====================================================" $Colors.Cyan
    Write-ColorText "          网站聚合平台 - PowerShell 部署脚本" $Colors.Cyan
    Write-ColorText "====================================================" $Colors.Cyan
    Write-Host ""
    
    # 检查是否在项目根目录
    if (-not (Test-Path "package.json")) {
        Write-Error "请在项目根目录运行此脚本"
        return
    }
    
    # 处理不同的操作
    switch ($Action.ToLower()) {
        "clean" {
            Clean-Project
            return
        }
        "dev" {
            if (-not (Test-Environment)) { return }
            
            $pkgManager = Get-PackageManager
            if (-not $pkgManager) {
                Write-Error "未检测到 npm、yarn 或 pnpm"
                return
            }
            
            Write-Step "2/8" "选择包管理器..."
            Write-Success "使用 $($pkgManager.Name)"
            
            if (-not (Install-Dependencies -PkgManager $pkgManager)) { return }
            if (-not (Test-EnvConfig)) { return }
            
            Start-DevServer -PkgManager $pkgManager
            return
        }
        "build" {
            if (-not (Test-Environment)) { return }
            
            $pkgManager = Get-PackageManager
            if (-not $pkgManager) {
                Write-Error "未检测到 npm、yarn 或 pnpm"
                return
            }
            
            Write-Step "2/8" "选择包管理器..."
            Write-Success "使用 $($pkgManager.Name)"
            
            if (-not (Install-Dependencies -PkgManager $pkgManager)) { return }
            if (-not (Test-EnvConfig)) { return }
            if (-not (Build-Project -PkgManager $pkgManager)) { return }
            
            Write-Success "构建完成"
            return
        }
        "deploy" {
            # 完整部署流程
            if (-not (Test-Environment)) { return }
            
            Write-Step "2/8" "选择包管理器..."
            $pkgManager = Get-PackageManager
            if (-not $pkgManager) {
                Write-Error "未检测到 npm、yarn 或 pnpm"
                return
            }
            Write-Success "使用 $($pkgManager.Name)"
            
            if (-not (Install-Dependencies -PkgManager $pkgManager)) { return }
            if (-not (Test-EnvConfig)) { return }
            if (-not (Build-Project -PkgManager $pkgManager)) { return }
            
            Manage-Git
            
            $result = Deploy-Options
            
            if ($result -eq "dev") {
                Start-DevServer -PkgManager $pkgManager
            } else {
                Show-Summary -PkgManager $pkgManager
                Read-Host "按 Enter 键退出"
            }
        }
        default {
            Write-Error "未知操作: $Action"
            Show-Help
        }
    }
}

# 错误处理
$ErrorActionPreference = "Stop"

try {
    Main
} catch {
    Write-Error "脚本执行过程中出现错误: $_"
    Read-Host "按 Enter 键退出"
}