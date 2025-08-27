# 网站聚合平台部署指南

## 📋 部署前准备

### 1. 环境要求
- Node.js 18.0.0 或更高版本
- npm 或 pnpm 包管理器
- Git

### 2. 必要的第三方服务
- **Supabase账户** - 用于数据库和认证
- **Vercel账户** - 用于前端部署（推荐）
- **域名**（可选）- 自定义域名

## 🗄️ Supabase 数据库配置

### 1. 创建 Supabase 项目
1. 访问 [supabase.com](https://supabase.com) 并创建账户
2. 点击 "New project" 创建新项目
3. 填写项目信息：
   - **Name**: `website-directory`
   - **Database Password**: 设置强密码
   - **Region**: 选择距离用户最近的区域

### 2. 获取项目配置信息
在项目面板的 Settings > API 页面获取：
- **Project URL**: `https://your-project-ref.supabase.co`
- **anon (public) key**: `eyJ...` 
- **service_role (secret) key**: `eyJ...`

### 3. 执行数据库迁移
1. 复制 `supabase/migrations/20250827000000_websites.sql` 中的所有SQL
2. 在 Supabase 面板的 SQL Editor 中执行
3. 确认以下表已创建：
   - `websites` - 网站信息表
   - `website_categories` - 分类表
   - `website_visits` - 访问记录表

### 4. 配置认证
在 Authentication > Settings 中：
- 启用 Email 认证
- 设置 Site URL: `https://your-domain.com`
- 配置 Redirect URLs: `https://your-domain.com/auth/callback`

## 🌐 Vercel 部署配置

### 1. 准备代码仓库
```bash
# 初始化 Git 仓库
git init
git add .
git commit -m "Initial commit: Website Directory Platform"

# 推送到 GitHub
git remote add origin https://github.com/your-username/website-directory.git
git branch -M main
git push -u origin main
```

### 2. Vercel 部署
1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击 "New Project"
3. 导入你的 GitHub 仓库
4. 配置构建设置：
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

### 3. 环境变量配置
在 Vercel 项目设置中添加以下环境变量：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

可选的 AI 功能环境变量：
```env
ANTHROPIC_API_KEY=sk-ant-api03-...
OPENAI_API_KEY=sk-...
```

### 4. 部署
1. 点击 "Deploy" 开始部署
2. 等待构建完成
3. 访问分配的 Vercel URL 测试

## 🎯 初始化数据

### 1. 创建管理员账户
1. 访问你的网站的 `/login` 页面
2. 注册一个账户（这将是第一个用户）
3. 在 Supabase 面板的 Authentication > Users 中找到你的用户
4. 复制用户 UUID

### 2. 设置管理员权限
在 Supabase SQL Editor 中执行：
```sql
-- 替换 'your-user-uuid' 为实际的用户 UUID
UPDATE auth.users 
SET raw_app_meta_data = jsonb_set(
  coalesce(raw_app_meta_data, '{}'),
  '{role}',
  '"admin"'
)
WHERE id = 'your-user-uuid';
```

### 3. 添加示例数据（可选）
```sql
-- 添加一些示例网站
INSERT INTO websites (
  website_name, website_url, website_description, 
  category, tags, status, is_active, is_featured,
  submitter_name, submitter_email
) VALUES 
(
  'GitHub',
  'https://github.com',
  '全球最大的代码托管平台，支持版本控制和协作开发',
  '开发工具',
  ARRAY['代码托管', '版本控制', '开发'],
  'approved',
  true,
  true,
  '管理员',
  'admin@example.com'
),
(
  'Figma',
  'https://figma.com',
  '在线协作设计工具，支持UI/UX设计和原型制作',
  '设计资源',
  ARRAY['设计', 'UI', 'UX', '协作'],
  'approved',
  true,
  true,
  '管理员',
  'admin@example.com'
);
```

## 🔧 自定义配置

### 1. 修改网站信息
编辑以下文件来自定义你的网站：
- `components/hero.tsx` - 首页标题和描述
- `app/layout.tsx` - 网站元数据
- `public/` - 网站图标和图片

### 2. 自定义分类
你可以在管理后台 `/admin/categories` 中：
- 添加新的分类
- 修改分类颜色和图标
- 调整分类排序

### 3. 域名配置
在 Vercel 中：
1. 进入项目设置 > Domains
2. 添加你的自定义域名
3. 按照提示配置 DNS

## 🔒 安全配置

### 1. 数据库安全
- 确保 service role key 只在服务器端使用
- 定期更新数据库密码
- 启用 Supabase 的 RLS (Row Level Security)

### 2. 认证安全
- 配置正确的重定向 URL
- 启用邮箱验证
- 考虑启用 2FA

### 3. API 安全
- 保护 API 密钥安全
- 设置适当的 CORS 策略
- 监控 API 使用情况

## 📈 监控和维护

### 1. 性能监控
- 使用 Vercel Analytics 监控性能
- 监控 Supabase 数据库使用情况
- 设置错误报告

### 2. 备份策略
- 定期导出 Supabase 数据
- 备份关键配置文件
- 保存环境变量的安全副本

### 3. 更新维护
- 定期更新依赖包
- 监控安全漏洞
- 备份数据库后再进行重大更新

## 🚀 部署清单

- [ ] 创建 Supabase 项目
- [ ] 执行数据库迁移
- [ ] 配置认证设置
- [ ] 创建 GitHub 仓库
- [ ] 配置 Vercel 项目
- [ ] 设置环境变量
- [ ] 部署应用
- [ ] 创建管理员账户
- [ ] 测试核心功能
- [ ] 添加初始数据
- [ ] 配置自定义域名（可选）
- [ ] 设置监控和备份

## 💡 故障排除

### 常见问题
1. **构建失败** - 检查 Node.js 版本和依赖
2. **数据库连接失败** - 验证 Supabase 配置
3. **认证不工作** - 检查重定向 URL 配置
4. **环境变量未生效** - 确保变量名正确且已保存

### 获取帮助
- 查看浏览器开发者工具的控制台错误
- 检查 Vercel 部署日志
- 查看 Supabase 项目日志
- 参考官方文档