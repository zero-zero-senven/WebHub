#!/bin/bash

# 设置颜色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 设置错误处理
set -e

# 清屏并显示标题
clear
echo -e "${CYAN}"
echo "===================================================="
echo "          网站聚合平台 - Linux/macOS 部署脚本"
echo "===================================================="
echo -e "${NC}"

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_step() {
    echo -e "${PURPLE}[$1]${NC} $2"
}

# 检查命令是否存在
check_command() {
    if command -v $1 >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# 获取包管理器
get_package_manager() {
    if check_command pnpm; then
        echo "pnpm"
    elif check_command yarn; then
        echo "yarn"
    elif check_command npm; then
        echo "npm"
    else
        echo ""
    fi
}

# 主要部署函数
main() {
    log_step "1/8" "检查环境依赖..."
    
    # 检查 Node.js
    if ! check_command node; then
        log_error "未检测到 Node.js，请先安装 Node.js 18.0.0 或更高版本"
        echo "安装方法:"
        echo "  Ubuntu/Debian: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs"
        echo "  CentOS/RHEL: curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash - && sudo yum install -y nodejs"
        echo "  macOS: brew install node"
        echo "  或访问: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node --version)
    log_success "Node.js 版本: $NODE_VERSION"
    
    # 检查 Git
    if ! check_command git; then
        log_error "未检测到 Git，请先安装 Git"
        echo "安装方法:"
        echo "  Ubuntu/Debian: sudo apt-get install git"
        echo "  CentOS/RHEL: sudo yum install git"
        echo "  macOS: brew install git"
        exit 1
    fi
    
    GIT_VERSION=$(git --version)
    log_success "Git 版本: $GIT_VERSION"
    
    log_step "2/8" "选择包管理器..."
    
    PKG_MANAGER=$(get_package_manager)
    if [ -z "$PKG_MANAGER" ]; then
        log_error "未检测到 npm、yarn 或 pnpm"
        exit 1
    fi
    
    case $PKG_MANAGER in
        pnpm)
            INSTALL_CMD="pnpm install"
            BUILD_CMD="pnpm build"
            DEV_CMD="pnpm dev"
            ;;
        yarn)
            INSTALL_CMD="yarn install"
            BUILD_CMD="yarn build"
            DEV_CMD="yarn dev"
            ;;
        npm)
            INSTALL_CMD="npm install"
            BUILD_CMD="npm run build"
            DEV_CMD="npm run dev"
            ;;
    esac
    
    log_success "使用 $PKG_MANAGER"
    
    log_step "3/8" "安装项目依赖..."
    
    if ! $INSTALL_CMD; then
        log_error "依赖安装失败"
        exit 1
    fi
    log_success "依赖安装完成"
    
    log_step "4/8" "检查环境配置..."
    
    if [ ! -f ".env.local" ]; then
        if [ -f ".env.example" ]; then
            cp ".env.example" ".env.local"
            log_warning "已创建 .env.local 文件，请配置 Supabase 相关环境变量"
            echo "  编辑文件: .env.local"
            echo "  需要配置:"
            echo "    - NEXT_PUBLIC_SUPABASE_URL"
            echo "    - NEXT_PUBLIC_SUPABASE_ANON_KEY"
            echo "    - SUPABASE_SERVICE_ROLE_KEY"
            echo ""
            read -p "是否现在编辑配置文件? (y/n): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                ${EDITOR:-nano} .env.local
            fi
        else
            log_error "未找到 .env.example 文件"
            exit 1
        fi
    else
        log_success "环境配置文件已存在"
    fi
    
    log_step "5/8" "构建项目..."
    
    if ! $BUILD_CMD; then
        log_error "项目构建失败"
        echo "请检查环境变量配置和代码是否正确"
        exit 1
    fi
    log_success "项目构建成功"
    
    log_step "6/8" "Git 仓库管理..."
    
    if [ ! -d ".git" ]; then
        log_info "初始化 Git 仓库..."
        git init
        git add .
        git commit -m "Initial commit: Website Directory Platform"
        log_success "Git 仓库初始化完成"
    else
        log_success "Git 仓库已存在"
        
        # 检查是否有未提交的更改
        if ! git diff --quiet --exit-code; then
            log_warning "检测到未提交的更改"
            read -p "是否提交这些更改? (y/n): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                git add .
                read -p "请输入提交信息: " COMMIT_MSG
                if [ -z "$COMMIT_MSG" ]; then
                    COMMIT_MSG="Update: deployment preparation"
                fi
                git commit -m "$COMMIT_MSG"
                log_success "更改已提交"
            fi
        fi
    fi
    
    log_step "7/8" "部署选项..."
    
    echo "选择部署方式:"
    echo "1. 自动部署到 Vercel"
    echo "2. 生成部署包"
    echo "3. 启动开发服务器"
    echo "4. 跳过部署"
    read -p "请选择 (1-4): " -n 1 -r DEPLOY_OPTION
    echo
    
    case $DEPLOY_OPTION in
        1)
            echo ""
            log_info "部署到 Vercel..."
            
            # 检查 Vercel CLI
            if ! check_command vercel; then
                log_warning "未检测到 Vercel CLI，正在安装..."
                npm install -g vercel
            fi
            
            log_warning "请在浏览器中完成 Vercel 登录，然后返回这里..."
            vercel login
            
            log_info "开始部署..."
            if vercel --prod; then
                log_success "部署成功！"
            else
                log_error "部署失败，请检查配置"
            fi
            ;;
        2)
            echo ""
            log_info "生成部署包..."
            rm -rf dist
            mkdir -p dist
            cp -r .next dist/
            cp -r public dist/
            cp package.json dist/
            cp next.config.js dist/
            log_success "部署包已生成到 dist 目录"
            ;;
        3)
            echo ""
            log_success "启动开发服务器..."
            echo "服务器地址: http://localhost:3000"
            echo "管理后台: http://localhost:3000/admin"
            echo "按 Ctrl+C 停止服务器"
            $DEV_CMD
            ;;
        4)
            log_warning "跳过部署"
            ;;
        *)
            log_warning "无效选择，跳过部署"
            ;;
    esac
    
    log_step "8/8" "部署完成！"
    
    echo ""
    echo -e "${CYAN}====================================================${NC}"
    echo -e "${CYAN}                   部署信息总结${NC}"
    echo -e "${CYAN}====================================================${NC}"
    echo "项目名称: 网站聚合平台"
    echo "技术栈: Next.js 14 + TypeScript + Tailwind CSS"
    echo "包管理器: $PKG_MANAGER"
    echo -e "构建状态: ${GREEN}成功${NC}"
    echo ""
    echo "后续步骤:"
    echo "1. 配置 Supabase 数据库"
    echo "2. 执行数据库迁移文件"
    echo "3. 创建管理员账户"
    echo "4. 添加初始数据"
    echo ""
    echo "相关文档:"
    echo "- README.md - 项目说明"
    echo "- DEPLOYMENT_GUIDE.md - 详细部署指南"
    echo ""
    echo "常用命令:"
    echo "- 开发服务器: $DEV_CMD"
    echo "- 构建项目: $BUILD_CMD"
    echo "- 类型检查: $PKG_MANAGER run lint"
    echo ""
    echo -e "${CYAN}====================================================${NC}"
    
    if [ "$DEPLOY_OPTION" != "3" ]; then
        echo ""
        read -p "按 Enter 键退出..."
    fi
}

# 错误处理
trap 'log_error "脚本执行过程中出现错误，请检查上面的错误信息"; exit 1' ERR

# 检查脚本是否在项目根目录运行
if [ ! -f "package.json" ]; then
    log_error "请在项目根目录运行此脚本"
    exit 1
fi

# 运行主函数
main "$@"