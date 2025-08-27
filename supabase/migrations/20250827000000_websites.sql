-- 创建适合聚合网站的 websites 表，基于原 products 表但字段更符合网站聚合的需求
CREATE TABLE public.websites (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NULL DEFAULT timezone('utc'::text, now()),
  
  -- 网站基本信息
  website_name TEXT NOT NULL,              -- 网站名称 (原 codename)
  website_url TEXT NOT NULL,               -- 网站地址 (原 product_website)
  website_description TEXT NOT NULL,       -- 网站描述 (原 description)
  website_slogan TEXT,                     -- 网站标语 (原 punchline)
  logo_url TEXT,                           -- 网站图标 (原 logo_src)
  favicon_url TEXT,                        -- 网站favicon
  
  -- 分类和标签
  category TEXT,                           -- 主分类
  subcategory TEXT,                        -- 子分类
  tags TEXT[] NULL,                        -- 标签数组
  labels TEXT[] NULL,                      -- 标签数组
  
  -- 网站属性
  language TEXT DEFAULT 'zh-CN',           -- 网站主要语言
  country TEXT DEFAULT 'CN',               -- 网站所属国家
  is_free BOOLEAN DEFAULT true,            -- 是否免费
  requires_login BOOLEAN DEFAULT false,    -- 是否需要登录
  
  -- 统计信息
  view_count INTEGER DEFAULT 0,            -- 查看次数
  click_count INTEGER DEFAULT 0,           -- 点击次数
  rating DECIMAL(3,2) DEFAULT 0.00,        -- 评分 (0-5)
  
  -- 状态管理
  status TEXT DEFAULT 'pending',           -- 状态: pending, approved, rejected, inactive
  is_featured BOOLEAN DEFAULT false,       -- 是否推荐
  is_active BOOLEAN DEFAULT true,          -- 是否激活
  
  -- 提交者信息
  submitter_name TEXT,                     -- 提交者姓名 (原 full_name)
  submitter_email TEXT,                    -- 提交者邮箱 (原 email)
  submitter_contact TEXT,                  -- 联系方式 (原 twitter_handle)
  user_id UUID,                            -- 关联用户ID (可为空，支持匿名提交)
  
  -- 额外信息
  website_type TEXT,                       -- 网站类型: tool, blog, ecommerce, education, etc.
  accessibility_features TEXT[],           -- 无障碍功能
  mobile_friendly BOOLEAN DEFAULT true,    -- 是否移动端友好
  
  CONSTRAINT websites_pkey PRIMARY KEY (id),
  CONSTRAINT websites_name_key UNIQUE (website_name),
  CONSTRAINT websites_url_key UNIQUE (website_url),
  CONSTRAINT websites_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users (id)
) TABLESPACE pg_default;

-- 启用行级安全
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY;

-- 创建安全策略
-- 所有人都可以查看已批准的网站
CREATE POLICY "Public can view approved websites" ON public.websites FOR SELECT
  USING (status = 'approved' AND is_active = true);

-- 用户可以查看自己提交的网站
CREATE POLICY "Users can view own websites" ON public.websites FOR SELECT
  USING (auth.uid() = user_id);

-- 用户可以提交网站
CREATE POLICY "Users can insert websites" ON public.websites FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- 用户可以更新自己的网站
CREATE POLICY "Users can update own websites" ON public.websites FOR UPDATE
  USING (auth.uid() = user_id);

-- 用户可以删除自己的网站
CREATE POLICY "Users can delete own websites" ON public.websites FOR DELETE
  USING (auth.uid() = user_id);

-- 创建性能优化索引
CREATE INDEX idx_websites_category ON public.websites (category);
CREATE INDEX idx_websites_status ON public.websites (status);
CREATE INDEX idx_websites_tags ON public.websites USING GIN (tags);
CREATE INDEX idx_websites_labels ON public.websites USING GIN (labels);
CREATE INDEX idx_websites_featured ON public.websites (is_featured);
CREATE INDEX idx_websites_type ON public.websites (website_type);
CREATE INDEX idx_websites_free ON public.websites (is_free);

-- 创建网站分类表
CREATE TABLE public.website_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NULL DEFAULT timezone('utc'::text, now()),
  
  name TEXT NOT NULL,                      -- 分类名称
  name_en TEXT,                            -- 英文名称
  description TEXT,                        -- 分类描述
  icon TEXT,                               -- 分类图标
  color TEXT DEFAULT '#6366f1',            -- 分类颜色
  parent_id UUID,                          -- 父分类ID (支持多级分类)
  sort_order INTEGER DEFAULT 0,            -- 排序
  is_active BOOLEAN DEFAULT true,          -- 是否激活
  
  CONSTRAINT website_categories_pkey PRIMARY KEY (id),
  CONSTRAINT website_categories_name_key UNIQUE (name),
  CONSTRAINT website_categories_parent_fkey FOREIGN KEY (parent_id) REFERENCES public.website_categories (id)
) TABLESPACE pg_default;

-- 为分类表创建索引
CREATE INDEX idx_categories_parent ON public.website_categories (parent_id);
CREATE INDEX idx_categories_active ON public.website_categories (is_active);

-- 创建网站访问记录表
CREATE TABLE public.website_visits (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  website_id UUID NOT NULL,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  visitor_ip TEXT,                         -- 访问者IP（可选）
  user_agent TEXT,                         -- 浏览器信息（可选）
  referrer TEXT,                           -- 来源页面（可选）
  
  CONSTRAINT website_visits_pkey PRIMARY KEY (id),
  CONSTRAINT website_visits_website_fkey FOREIGN KEY (website_id) REFERENCES public.websites (id) ON DELETE CASCADE
) TABLESPACE pg_default;

-- 创建更新访问计数的函数
CREATE OR REPLACE FUNCTION increment_website_visit_count(website_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.website_visits (website_id) VALUES (website_id);
END;
$$ LANGUAGE plpgsql;

-- 创建更新访问计数的触发器函数
CREATE OR REPLACE FUNCTION update_website_visit_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.websites
  SET view_count = (
    SELECT COUNT(*) FROM public.website_visits WHERE website_id = NEW.website_id
  )
  WHERE id = NEW.website_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器
CREATE TRIGGER trigger_update_website_visit_count
AFTER INSERT ON public.website_visits
FOR EACH ROW
EXECUTE FUNCTION update_website_visit_count();

-- 插入一些默认分类数据
INSERT INTO public.website_categories (name, name_en, description, icon, color, sort_order) VALUES 
('开发工具', 'Development', '编程和开发相关的工具网站', '⚒️', '#3b82f6', 1),
('设计资源', 'Design', '设计素材、工具和灵感相关网站', '🎨', '#8b5cf6', 2),
('学习教育', 'Education', '在线学习、教程和知识分享网站', '📚', '#10b981', 3),
('办公效率', 'Productivity', '提高工作效率的工具和服务', '📊', '#f59e0b', 4),
('娱乐休闲', 'Entertainment', '游戏、视频、音乐等娱乐网站', '🎮', '#ef4444', 5),
('生活服务', 'Lifestyle', '日常生活相关的实用网站', '🏠', '#06b6d4', 6),
('新闻资讯', 'News', '新闻、博客和信息类网站', '📰', '#6366f1', 7),
('社交网络', 'Social', '社交媒体和社区类网站', '👥', '#ec4899', 8);