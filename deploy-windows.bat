@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion

echo.
echo ====================================================
echo          网站聚合平台 - Windows 部署脚本
echo ====================================================
echo.

:: 设置颜色（兼容PowerShell）
set "RED=[91m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "RESET=[0m"

:: 检查 Node.js 是否安装
echo %BLUE%[1/8] 检查环境依赖...%RESET%
node --version > nul 2>&1
if errorlevel 1 (
    echo %RED%错误: 未检测到 Node.js，请先安装 Node.js 18.0.0 或更高版本%RESET%
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: 显示 Node.js 版本
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo %GREEN%✓ Node.js 版本: !NODE_VERSION!%RESET%

:: 检查 Git 是否安装
git --version > nul 2>&1
if errorlevel 1 (
    echo %RED%错误: 未检测到 Git，请先安装 Git%RESET%
    echo 下载地址: https://git-scm.com/
    pause
    exit /b 1
)

:: 显示 Git 版本
for /f "tokens=*" %%i in ('git --version') do set GIT_VERSION=%%i
echo %GREEN%✓ Git 版本: !GIT_VERSION!%RESET%

:: 检查包管理器
echo.
echo %BLUE%[2/8] 选择包管理器...%RESET%
pnpm --version > nul 2>&1
if not errorlevel 1 (
    set PKG_MANAGER=pnpm
    set INSTALL_CMD=pnpm install
    set BUILD_CMD=pnpm build
    set DEV_CMD=pnpm dev
    echo %GREEN%✓ 使用 pnpm%RESET%
) else (
    npm --version > nul 2>&1
    if not errorlevel 1 (
        set PKG_MANAGER=npm
        set INSTALL_CMD=npm install
        set BUILD_CMD=npm run build
        set DEV_CMD=npm run dev
        echo %GREEN%✓ 使用 npm%RESET%
    ) else (
        echo %RED%错误: 未检测到 npm 或 pnpm%RESET%
        pause
        exit /b 1
    )
)

:: 安装依赖
echo.
echo %BLUE%[3/8] 安装项目依赖...%RESET%
call !INSTALL_CMD!
if errorlevel 1 (
    echo %RED%错误: 依赖安装失败%RESET%
    pause
    exit /b 1
)
echo %GREEN%✓ 依赖安装完成%RESET%

:: 检查环境变量文件
echo.
echo %BLUE%[4/8] 检查环境配置...%RESET%
if not exist ".env.local" (
    if exist ".env.example" (
        copy ".env.example" ".env.local" > nul
        echo %YELLOW%已创建 .env.local 文件，请配置 Supabase 相关环境变量%RESET%
        echo   编辑文件: .env.local
        echo   需要配置:
        echo     - NEXT_PUBLIC_SUPABASE_URL
        echo     - NEXT_PUBLIC_SUPABASE_ANON_KEY
        echo     - SUPABASE_SERVICE_ROLE_KEY
        echo.
        echo %YELLOW%是否现在打开配置文件? (y/n)%RESET%
        set /p OPEN_CONFIG=
        if /i "!OPEN_CONFIG!"=="y" (
            start notepad .env.local
            echo 请配置完成后按任意键继续...
            pause > nul
        )
    ) else (
        echo %RED%错误: 未找到 .env.example 文件%RESET%
        pause
        exit /b 1
    )
) else (
    echo %GREEN%✓ 环境配置文件已存在%RESET%
)

:: 构建项目
echo.
echo %BLUE%[5/8] 构建项目...%RESET%
call !BUILD_CMD!
if errorlevel 1 (
    echo %RED%错误: 项目构建失败%RESET%
    echo 请检查环境变量配置和代码是否正确
    pause
    exit /b 1
)
echo %GREEN%✓ 项目构建成功%RESET%

:: Git 初始化和提交
echo.
echo %BLUE%[6/8] Git 仓库管理...%RESET%
if not exist ".git" (
    echo 初始化 Git 仓库...
    git init
    git add .
    git commit -m "Initial commit: Website Directory Platform"
    echo %GREEN%✓ Git 仓库初始化完成%RESET%
) else (
    echo %GREEN%✓ Git 仓库已存在%RESET%
    
    :: 检查是否有未提交的更改
    git diff --quiet --exit-code
    if errorlevel 1 (
        echo %YELLOW%检测到未提交的更改，是否提交? (y/n)%RESET%
        set /p COMMIT_CHANGES=
        if /i "!COMMIT_CHANGES!"=="y" (
            git add .
            echo 请输入提交信息:
            set /p COMMIT_MSG=
            if "!COMMIT_MSG!"=="" set COMMIT_MSG=Update: deployment preparation
            git commit -m "!COMMIT_MSG!"
            echo %GREEN%✓ 更改已提交%RESET%
        )
    )
)

:: Vercel 部署选项
echo.
echo %BLUE%[7/8] 部署选项...%RESET%
echo 选择部署方式:
echo 1. 自动部署到 Vercel
echo 2. 生成部署包
echo 3. 启动开发服务器
echo 4. 跳过部署
set /p DEPLOY_OPTION=请选择 (1-4): 

if "!DEPLOY_OPTION!"=="1" (
    echo.
    echo 部署到 Vercel...
    
    :: 检查 Vercel CLI
    vercel --version > nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%未检测到 Vercel CLI，正在安装...%RESET%
        npm install -g vercel
    )
    
    echo %YELLOW%请在浏览器中完成 Vercel 登录，然后返回这里...%RESET%
    vercel login
    
    echo 开始部署...
    vercel --prod
    
    if not errorlevel 1 (
        echo %GREEN%✓ 部署成功！%RESET%
    ) else (
        echo %RED%部署失败，请检查配置%RESET%
    )
    
) else if "!DEPLOY_OPTION!"=="2" (
    echo.
    echo 生成部署包...
    if exist "dist" rmdir /s /q dist
    mkdir dist
    xcopy /s /e /i .next dist\.next > nul
    xcopy /s /e /i public dist\public > nul
    copy package.json dist\ > nul
    copy next.config.js dist\ > nul
    echo %GREEN%✓ 部署包已生成到 dist 目录%RESET%
    
) else if "!DEPLOY_OPTION!"=="3" (
    echo.
    echo %GREEN%启动开发服务器...%RESET%
    echo 服务器地址: http://localhost:3000
    echo 管理后台: http://localhost:3000/admin
    echo 按 Ctrl+C 停止服务器
    call !DEV_CMD!
    
) else (
    echo %YELLOW%跳过部署%RESET%
)

:: 完成
echo.
echo %BLUE%[8/8] 部署完成！%RESET%
echo.
echo ====================================================
echo                   部署信息总结
echo ====================================================
echo 项目名称: 网站聚合平台
echo 技术栈: Next.js 14 + TypeScript + Tailwind CSS
echo 包管理器: !PKG_MANAGER!
echo 构建状态: %GREEN%成功%RESET%
echo.
echo 后续步骤:
echo 1. 配置 Supabase 数据库
echo 2. 执行数据库迁移文件
echo 3. 创建管理员账户
echo 4. 添加初始数据
echo.
echo 相关文档:
echo - README.md - 项目说明
echo - DEPLOYMENT_GUIDE.md - 详细部署指南
echo.
echo 常用命令:
echo - 开发服务器: !DEV_CMD!
echo - 构建项目: !BUILD_CMD!
echo - 类型检查: !PKG_MANAGER! run lint
echo.
echo ====================================================

if "!DEPLOY_OPTION!"=="3" (
    echo 开发服务器正在运行中...
) else (
    echo 脚本执行完成，按任意键退出...
    pause > nul
)

endlocal