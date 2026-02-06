# 多邮箱聚合系统 - 工作计划

## TL;DR

> **快速概述**: 开发一个自托管的邮箱聚合Web客户端，通过IMAP/SMTP/OAuth2连接多个邮箱账户，提供统一收件箱和单独邮箱视图切换，支持完整的邮件收发功能。
> 
> **交付物**:
> - Next.js全栈Web应用
> - Docker Compose一键部署
> - 首次运行Web安装向导
> - 三栏式邮件阅读界面（响应式）
> - 完整后台管理系统
> 
> **预估工作量**: XL (大型项目)
> **并行执行**: YES - 4个Wave
> **关键路径**: 项目初始化 → 数据库 → 认证 → 邮箱管理 → 邮件同步 → 阅读界面 → 发送功能

---

## Context

### 原始需求
用户希望开发一个邮箱聚合的Web程序，通过SMTP/IMAP协议接入多个邮箱，统一管理所有邮件。要求开箱即用，通过Web界面进行配置，不使用配置文件。

### 访谈总结

**核心决策**:
- **技术栈**: Next.js (React) + Node.js + SQLite + Docker Compose
- **UI框架**: shadcn/ui + 三栏布局 + 亮暗主题
- **邮件存储**: 本地缓存邮件内容，附件实时下载
- **用户模式**: 单用户 + 访问密码保护
- **OAuth2**: 支持 Gmail/Outlook OAuth2认证
- **会话视图**: 邮件按对话分组显示
- **移动适配**: 响应式设计
- **语言**: 仅中文界面

**后台管理6大模块**:
1. 邮箱账户管理
2. 同步设置
3. 通知设置
4. 界面个性化
5. 安全设置
6. 系统设置

### Metis审查

**已解决的Gap**:
- OAuth2支持已确认
- 单用户模式已确认
- 会话分组已确认
- 响应式设计已确认
- 所有文件夹同步已确认

**应用的Guardrails** (见下方Must NOT Have)

---

## Work Objectives

### 核心目标
开发一个开箱即用的自托管邮箱聚合客户端，支持多邮箱管理、邮件收发、全文搜索，提供现代化的Web界面体验。

### 具体交付物
- `docker-compose.yml` - 一键启动配置
- `Dockerfile` - 应用镜像构建
- Next.js完整应用（前后端）
- SQLite数据库（FTS5全文搜索）
- 安装向导流程
- 三栏式邮件界面
- 后台管理系统

### 完成定义
- [ ] `docker-compose up -d` 成功启动
- [ ] 首次访问自动进入安装向导
- [ ] 可添加Gmail/Outlook (OAuth2) 和普通IMAP邮箱
- [ ] 邮件同步正常，聚合收件箱显示所有邮箱邮件
- [ ] 可发送邮件（富文本+附件）
- [ ] 全文搜索正常工作
- [ ] 后台管理所有设置项可用
- [ ] 响应式布局在手机上可用

### Must Have
- Docker Compose一键部署
- Web安装向导（无配置文件）
- OAuth2支持（Gmail/Outlook）
- IMAP/SMTP密码认证支持
- 聚合收件箱 + 单独邮箱切换
- 邮件会话分组
- 三栏式响应式布局
- 亮暗主题切换
- 邮件发送（富文本编辑器+附件）
- 全文搜索
- 后台管理6大模块

### Must NOT Have (Guardrails)

**功能边界**:
- ❌ 日历/联系人同步
- ❌ 多用户权限系统
- ❌ 邮件模板系统
- ❌ 邮件打开追踪/Analytics
- ❌ AI自动分类/标签
- ❌ 邮件规则/过滤器
- ❌ 桌面通知/Service Worker
- ❌ 离线PWA支持
- ❌ 邮件导出(EML)功能

**技术限制**:
- ❌ 不使用 Prisma/Drizzle ORM - 直接用 better-sqlite3
- ❌ 不使用 Redux/Zustand - React Context + SWR 足够
- ❌ 不使用微服务架构 - 单体Next.js应用
- ❌ 不使用消息队列 - 直接同步处理
- ❌ 不使用 Elasticsearch - SQLite FTS5
- ❌ 不创建抽象"邮件提供商"接口
- ❌ 不使用 NextAuth.js - 简单 cookie session
- ❌ 不使用 i18n 库 - 仅中文硬编码

---

## Verification Strategy

> **通用规则: 零人工干预**
>
> 所有任务必须通过Agent自动化验证，禁止出现"用户手动确认"类验收条件。

### 测试决策
- **测试基础设施**: 无
- **自动化测试**: 无单元测试
- **主要验证**: Agent-Executed QA Scenarios (Playwright + curl)

### Agent-Executed QA 验证工具

| 类型 | 工具 | 验证方式 |
|------|------|----------|
| **前端UI** | Playwright (playwright skill) | 导航、交互、断言DOM、截图 |
| **API** | Bash (curl) | 发送请求、解析响应、断言字段 |
| **Docker** | Bash | docker-compose命令、健康检查 |

---

## Execution Strategy

### 并行执行Wave

```
Wave 1 (立即开始):
├── Task 1: 项目初始化 (Next.js + Docker)
└── Task 2: 数据库Schema设计

Wave 2 (Wave 1完成后):
├── Task 3: 安装向导流程
├── Task 4: 认证系统
└── Task 5: 邮箱账户管理API

Wave 3 (Wave 2完成后):
├── Task 6: IMAP邮件同步引擎
├── Task 7: 邮件阅读界面
└── Task 8: SMTP邮件发送

Wave 4 (Wave 3完成后):
├── Task 9: 全文搜索
├── Task 10: 后台管理系统
└── Task 11: 最终集成和部署测试

关键路径: 1 → 3 → 4 → 5 → 6 → 7 → 11
预估加速: ~35% (相比纯串行)
```

### 依赖矩阵

| Task | 依赖 | 阻塞 | 可并行 |
|------|------|------|--------|
| 1 | 无 | 2-11 | 2 |
| 2 | 无 | 3-11 | 1 |
| 3 | 1, 2 | 4 | 4, 5 |
| 4 | 3 | 5, 6, 7, 8 | 5 |
| 5 | 2, 4 | 6, 7, 8 | 4 |
| 6 | 5 | 7, 9 | 7, 8 |
| 7 | 6 | 11 | 6, 8 |
| 8 | 5 | 11 | 6, 7 |
| 9 | 6 | 11 | 10 |
| 10 | 5 | 11 | 9 |
| 11 | 7, 8, 9, 10 | 无 | 无 |

---

## TODOs

### Task 1: 项目初始化和基础架构

**What to do**:
- 初始化 Next.js 15 项目 (App Router)
- 配置 TypeScript + ESLint + Prettier
- 安装并配置 shadcn/ui 组件库
- 配置 Tailwind CSS (亮暗主题)
- 创建 Dockerfile 和 docker-compose.yml
- 建立项目目录结构

**Must NOT do**:
- 不安装 Prisma/Drizzle
- 不配置 NextAuth.js
- 不安装 i18n 库

**Recommended Agent Profile**:
- **Category**: `quick`
  - Reason: 项目初始化是标准化操作，无需复杂逻辑
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 需要正确配置shadcn/ui和Tailwind主题

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 1 (with Task 2)
- **Blocks**: Tasks 3-11
- **Blocked By**: None

**References**:

**Pattern References**:
- Next.js 15 官方文档: `https://nextjs.org/docs/getting-started/installation`
- shadcn/ui 安装指南: `https://ui.shadcn.com/docs/installation/next`

**目录结构参考**:
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # 认证相关页面
│   ├── (main)/            # 主界面
│   ├── admin/             # 后台管理
│   ├── api/               # API Routes
│   └── setup/             # 安装向导
├── components/
│   ├── ui/                # shadcn/ui 组件
│   ├── mail/              # 邮件相关组件
│   └── admin/             # 管理后台组件
├── lib/
│   ├── db/                # 数据库操作
│   ├── mail/              # IMAP/SMTP封装
│   └── utils/             # 工具函数
└── types/                 # TypeScript类型
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: Next.js开发服务器启动成功
  Tool: Bash
  Preconditions: 项目目录已创建
  Steps:
    1. cd 项目目录 && npm install
    2. npm run dev &
    3. sleep 10
    4. curl -s http://localhost:3000
    5. Assert: 返回HTML内容
  Expected Result: 开发服务器正常运行
  Evidence: curl输出保存

Scenario: Docker构建成功
  Tool: Bash
  Preconditions: Dockerfile和docker-compose.yml已创建
  Steps:
    1. docker-compose build
    2. Assert: 构建无错误
    3. docker-compose up -d
    4. sleep 15
    5. curl -s http://localhost:3000/api/health
    6. Assert: 返回 {"status":"ok"}
    7. docker-compose down
  Expected Result: Docker容器正常运行
  Evidence: 命令输出保存

Scenario: shadcn/ui组件可用
  Tool: Playwright (playwright skill)
  Preconditions: 开发服务器运行中
  Steps:
    1. Navigate to: http://localhost:3000
    2. Assert: 页面加载无错误
    3. 检查是否存在shadcn/ui样式
  Expected Result: 页面正常渲染
  Evidence: .sisyphus/evidence/task-1-shadcn-test.png
```

**Commit**: YES
- Message: `feat(init): 初始化Next.js项目和Docker配置`
- Files: `package.json, Dockerfile, docker-compose.yml, src/*`

---

### Task 2: 数据库Schema设计和初始化

**What to do**:
- 安装 better-sqlite3
- 设计数据库Schema（accounts, emails, folders, settings, sessions）
- 创建 SQLite 数据库初始化脚本
- 配置 FTS5 全文搜索表
- 创建数据库访问层 (`src/lib/db/`)
- 实现加密工具（邮箱密码AES-256-GCM加密）

**Must NOT do**:
- 不使用 Prisma/Drizzle ORM
- 不创建复杂的抽象层

**Recommended Agent Profile**:
- **Category**: `unspecified-high`
  - Reason: 数据库设计需要仔细考虑表结构和关系
- **Skills**: []
  - 无特殊skill需求，纯后端逻辑

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 1 (with Task 1)
- **Blocks**: Tasks 3-11
- **Blocked By**: None

**References**:

**数据库Schema设计**:
```sql
-- 系统设置表
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER DEFAULT (unixepoch())
);

-- 邮箱账户表
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  -- IMAP配置
  imap_host TEXT NOT NULL,
  imap_port INTEGER DEFAULT 993,
  imap_secure INTEGER DEFAULT 1,
  -- SMTP配置
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER DEFAULT 465,
  smtp_secure INTEGER DEFAULT 1,
  -- 认证
  auth_type TEXT DEFAULT 'password', -- password | oauth2
  password_encrypted TEXT,
  oauth2_access_token TEXT,
  oauth2_refresh_token TEXT,
  oauth2_expires_at INTEGER,
  -- 状态
  is_active INTEGER DEFAULT 1,
  last_sync_at INTEGER,
  created_at INTEGER DEFAULT (unixepoch())
);

-- 文件夹表
CREATE TABLE folders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  type TEXT, -- inbox | sent | drafts | trash | spam | archive | custom
  unread_count INTEGER DEFAULT 0,
  total_count INTEGER DEFAULT 0,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 邮件表
CREATE TABLE emails (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  folder_id TEXT NOT NULL,
  message_id TEXT, -- Message-ID header
  thread_id TEXT,  -- 用于会话分组
  uid INTEGER,     -- IMAP UID
  subject TEXT,
  from_address TEXT,
  from_name TEXT,
  to_addresses TEXT, -- JSON array
  cc_addresses TEXT, -- JSON array
  date INTEGER,
  snippet TEXT,      -- 邮件摘要
  body_text TEXT,
  body_html TEXT,
  has_attachments INTEGER DEFAULT 0,
  attachments TEXT,  -- JSON array of {filename, size, contentType}
  is_read INTEGER DEFAULT 0,
  is_starred INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  raw_headers TEXT,
  created_at INTEGER DEFAULT (unixepoch()),
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE CASCADE
);

-- 全文搜索虚拟表
CREATE VIRTUAL TABLE emails_fts USING fts5(
  subject,
  from_address,
  from_name,
  body_text,
  content='emails',
  content_rowid='rowid'
);

-- 会话表
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  token TEXT UNIQUE NOT NULL,
  created_at INTEGER DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL
);

-- 同步状态表
CREATE TABLE sync_state (
  account_id TEXT PRIMARY KEY,
  folder_path TEXT,
  last_uid INTEGER DEFAULT 0,
  last_sync_at INTEGER,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
```

**外部参考**:
- better-sqlite3: `https://github.com/WiseLibs/better-sqlite3`
- SQLite FTS5: `https://www.sqlite.org/fts5.html`
- Node.js crypto (AES-256-GCM): `https://nodejs.org/api/crypto.html`

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 数据库初始化成功
  Tool: Bash
  Preconditions: better-sqlite3已安装
  Steps:
    1. 运行初始化脚本
    2. Assert: data/email.db 文件存在
    3. sqlite3 data/email.db ".tables"
    4. Assert: 输出包含 accounts, emails, folders, settings
  Expected Result: 所有表创建成功
  Evidence: 命令输出保存

Scenario: FTS5全文搜索表可用
  Tool: Bash
  Preconditions: 数据库已初始化
  Steps:
    1. sqlite3 data/email.db "SELECT * FROM emails_fts LIMIT 1"
    2. Assert: 命令执行无错误
  Expected Result: FTS5表可查询
  Evidence: 命令输出保存

Scenario: 加密工具正常工作
  Tool: Bash
  Preconditions: 加密模块已实现
  Steps:
    1. 运行加密测试脚本
    2. 加密字符串 "test_password"
    3. 解密并验证
    4. Assert: 解密结果等于原始字符串
  Expected Result: 加密解密往返成功
  Evidence: 测试输出保存
```

**Commit**: YES
- Message: `feat(db): 数据库Schema设计和初始化`
- Files: `src/lib/db/*, data/.gitkeep`

---

### Task 3: 安装向导流程

**What to do**:
- 创建安装状态检测中间件
- 设计安装向导页面 (`/setup`)
- 步骤1: 设置访问密码
- 步骤2: 配置基础设置（应用名称等）
- 步骤3: 添加首个邮箱（可选跳过）
- 步骤4: 完成安装
- 安装完成后禁止再次访问向导

**Must NOT do**:
- 不创建配置文件方式
- 不支持多管理员

**Recommended Agent Profile**:
- **Category**: `visual-engineering`
  - Reason: 需要设计精美的多步骤向导UI
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 向导流程需要良好的UX设计

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 2 (with Task 4, 5)
- **Blocks**: Task 4
- **Blocked By**: Tasks 1, 2

**References**:

**Pattern References**:
- shadcn/ui Steps组件模式: `https://ui.shadcn.com/docs/components/steps`
- Next.js中间件: `https://nextjs.org/docs/app/building-your-application/routing/middleware`

**安装向导流程**:
```
/setup
├── /setup/password     # 步骤1: 设置访问密码
├── /setup/basic        # 步骤2: 基础设置
├── /setup/account      # 步骤3: 添加邮箱(可跳过)
└── /setup/complete     # 步骤4: 完成
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 首次访问重定向到安装向导
  Tool: Playwright (playwright skill)
  Preconditions: 全新安装，数据库为空
  Steps:
    1. Navigate to: http://localhost:3000
    2. Wait for: URL contains "/setup"
    3. Assert: 当前URL为 /setup 或 /setup/password
    4. Screenshot: .sisyphus/evidence/task-3-first-redirect.png
  Expected Result: 自动重定向到安装向导
  Evidence: .sisyphus/evidence/task-3-first-redirect.png

Scenario: 完成安装向导全流程
  Tool: Playwright (playwright skill)
  Preconditions: 全新安装
  Steps:
    1. Navigate to: http://localhost:3000/setup/password
    2. Fill: input[name="password"] → "Admin123!"
    3. Fill: input[name="confirmPassword"] → "Admin123!"
    4. Click: button[type="submit"]
    5. Wait for: URL contains "/setup/basic"
    6. Fill: input[name="appName"] → "我的邮箱"
    7. Click: button[type="submit"]
    8. Wait for: URL contains "/setup/account"
    9. Click: button containing "跳过"
    10. Wait for: URL contains "/setup/complete"
    11. Click: button containing "进入系统"
    12. Wait for: URL is "/" or "/mail"
    13. Screenshot: .sisyphus/evidence/task-3-setup-complete.png
  Expected Result: 成功完成安装向导并进入主界面
  Evidence: .sisyphus/evidence/task-3-setup-complete.png

Scenario: 安装完成后无法再次访问向导
  Tool: Playwright (playwright skill)
  Preconditions: 安装已完成
  Steps:
    1. Navigate to: http://localhost:3000/setup
    2. Wait for: navigation or redirect
    3. Assert: URL不包含 "/setup"
    4. Assert: 重定向到登录页或主页
  Expected Result: 向导入口被禁用
  Evidence: .sisyphus/evidence/task-3-setup-blocked.png
```

**Commit**: YES
- Message: `feat(setup): 实现Web安装向导流程`
- Files: `src/app/setup/*, src/middleware.ts`

---

### Task 4: 认证系统

**What to do**:
- 实现登录页面 (`/login`)
- 创建session管理（cookie-based）
- 实现认证中间件
- 登出功能
- 密码修改功能

**Must NOT do**:
- 不使用NextAuth.js
- 不实现多用户注册

**Recommended Agent Profile**:
- **Category**: `quick`
  - Reason: 单用户认证逻辑相对简单
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 登录页面需要美观设计

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 2 (with Task 3, 5)
- **Blocks**: Tasks 5, 6, 7, 8, 9, 10
- **Blocked By**: Task 3

**References**:

**Pattern References**:
- Next.js Server Actions: `https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations`
- HTTP-only Cookie: `https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#restrict_access_to_cookies`

**Session设计**:
```typescript
// src/lib/auth/session.ts
interface Session {
  id: string;
  token: string;
  createdAt: number;
  expiresAt: number;
}

// Cookie设置
const SESSION_COOKIE = {
  name: 'session_token',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7, // 7天
};
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 未登录访问主页重定向到登录页
  Tool: Playwright (playwright skill)
  Preconditions: 安装已完成，未登录
  Steps:
    1. 清除cookies
    2. Navigate to: http://localhost:3000/mail
    3. Wait for: URL contains "/login"
    4. Screenshot: .sisyphus/evidence/task-4-login-redirect.png
  Expected Result: 重定向到登录页
  Evidence: .sisyphus/evidence/task-4-login-redirect.png

Scenario: 正确密码登录成功
  Tool: Playwright (playwright skill)
  Preconditions: 安装已完成，密码为 "Admin123!"
  Steps:
    1. Navigate to: http://localhost:3000/login
    2. Fill: input[name="password"] → "Admin123!"
    3. Click: button[type="submit"]
    4. Wait for: navigation to "/mail" or "/"
    5. Assert: cookie "session_token" exists
    6. Screenshot: .sisyphus/evidence/task-4-login-success.png
  Expected Result: 登录成功进入主界面
  Evidence: .sisyphus/evidence/task-4-login-success.png

Scenario: 错误密码登录失败
  Tool: Playwright (playwright skill)
  Preconditions: 安装已完成
  Steps:
    1. Navigate to: http://localhost:3000/login
    2. Fill: input[name="password"] → "WrongPassword"
    3. Click: button[type="submit"]
    4. Wait for: .error-message visible
    5. Assert: 错误信息显示
    6. Assert: URL仍为 /login
    7. Screenshot: .sisyphus/evidence/task-4-login-fail.png
  Expected Result: 显示错误信息，停留在登录页
  Evidence: .sisyphus/evidence/task-4-login-fail.png

Scenario: 登出功能正常
  Tool: Playwright (playwright skill)
  Preconditions: 已登录状态
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. Click: 用户菜单按钮
    3. Click: "退出登录"
    4. Wait for: URL contains "/login"
    5. Assert: cookie "session_token" 不存在或已失效
  Expected Result: 成功登出
  Evidence: .sisyphus/evidence/task-4-logout.png
```

**Commit**: YES
- Message: `feat(auth): 实现单用户认证系统`
- Files: `src/app/login/*, src/lib/auth/*`

---

### Task 5: 邮箱账户管理

**What to do**:
- 邮箱账户CRUD API (`/api/accounts`)
- 添加邮箱页面（支持IMAP/SMTP和OAuth2）
- OAuth2回调处理（Gmail/Outlook）
- IMAP连接测试功能
- 邮箱编辑/删除功能
- 邮箱列表展示

**Must NOT do**:
- 不创建抽象Provider接口
- 不支持Gmail/Outlook以外的OAuth2

**Recommended Agent Profile**:
- **Category**: `unspecified-high`
  - Reason: OAuth2流程复杂，需要处理多种认证方式
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 邮箱配置表单需要良好UX

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 2 (with Task 3, 4)
- **Blocks**: Tasks 6, 7, 8
- **Blocked By**: Tasks 2, 4

**References**:

**OAuth2配置参考**:
```typescript
// Gmail OAuth2
const GMAIL_CONFIG = {
  authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scope: 'https://mail.google.com/',
  // 需要在Google Cloud Console配置
};

// Outlook OAuth2
const OUTLOOK_CONFIG = {
  authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scope: 'https://outlook.office.com/IMAP.AccessAsUser.All https://outlook.office.com/SMTP.Send offline_access',
};
```

**IMAP常用参数**:
```typescript
interface ImapConfig {
  host: string;        // 必填
  port: number;        // 默认993
  secure: boolean;     // 默认true (SSL/TLS)
  auth: {
    user: string;      // 必填
    pass?: string;     // 密码认证
    accessToken?: string; // OAuth2
  };
  // 高级选项
  tls?: {
    rejectUnauthorized: boolean; // 是否验证证书
  };
}
```

**常用邮箱预设**:
```typescript
const PRESETS = {
  'gmail.com': {
    imap: { host: 'imap.gmail.com', port: 993 },
    smtp: { host: 'smtp.gmail.com', port: 465 },
    authType: 'oauth2',
  },
  'outlook.com': {
    imap: { host: 'outlook.office365.com', port: 993 },
    smtp: { host: 'smtp.office365.com', port: 587 },
    authType: 'oauth2',
  },
  'qq.com': {
    imap: { host: 'imap.qq.com', port: 993 },
    smtp: { host: 'smtp.qq.com', port: 465 },
    authType: 'password',
  },
  '163.com': {
    imap: { host: 'imap.163.com', port: 993 },
    smtp: { host: 'smtp.163.com', port: 465 },
    authType: 'password',
  },
};
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 添加IMAP邮箱成功
  Tool: Playwright (playwright skill)
  Preconditions: 已登录，有测试邮箱账号
  Steps:
    1. Navigate to: http://localhost:3000/admin/accounts/new
    2. Fill: input[name="email"] → "test@163.com"
    3. Assert: 自动填充IMAP/SMTP服务器信息
    4. Fill: input[name="password"] → "[测试授权码]"
    5. Click: "测试连接" 按钮
    6. Wait for: 连接测试结果
    7. If 成功: Click "保存" 按钮
    8. Wait for: 返回邮箱列表
    9. Assert: 列表中包含新添加的邮箱
    10. Screenshot: .sisyphus/evidence/task-5-add-account.png
  Expected Result: 邮箱添加成功并显示在列表
  Evidence: .sisyphus/evidence/task-5-add-account.png

Scenario: OAuth2邮箱授权流程
  Tool: Playwright (playwright skill)
  Preconditions: 已配置OAuth2客户端ID
  Steps:
    1. Navigate to: http://localhost:3000/admin/accounts/new
    2. Click: "Gmail" 预设按钮
    3. Click: "授权登录" 按钮
    4. Assert: 跳转到Google授权页面
    5. (手动授权后回调)
    6. Wait for: 回调完成，返回邮箱列表
  Expected Result: OAuth2授权流程正确跳转
  Note: 完整OAuth2测试需要真实Google账号

Scenario: 邮箱列表API正常
  Tool: Bash (curl)
  Preconditions: 已登录，已添加邮箱
  Steps:
    1. curl -s -b cookies.txt http://localhost:3000/api/accounts
    2. Assert: HTTP status 200
    3. Assert: 返回JSON数组
    4. Assert: 每个账户包含 id, email, name
  Expected Result: API返回邮箱列表
  Evidence: 响应体保存

Scenario: 删除邮箱成功
  Tool: Bash (curl)
  Preconditions: 已登录，存在测试邮箱
  Steps:
    1. curl -s -X DELETE -b cookies.txt http://localhost:3000/api/accounts/[id]
    2. Assert: HTTP status 200 或 204
    3. curl -s -b cookies.txt http://localhost:3000/api/accounts
    4. Assert: 列表中不再包含已删除邮箱
  Expected Result: 邮箱删除成功
  Evidence: 响应体保存
```

**Commit**: YES
- Message: `feat(accounts): 实现邮箱账户管理和OAuth2支持`
- Files: `src/app/api/accounts/*, src/app/admin/accounts/*, src/lib/mail/oauth2.ts`

---

### Task 6: IMAP邮件同步引擎

**What to do**:
- 安装 imapflow 库
- 实现IMAP连接管理
- 文件夹同步（识别特殊文件夹）
- 邮件增量同步（基于UID）
- 邮件解析（使用mailparser）
- 同步状态管理
- 定时同步任务
- 邮件会话分组（Thread）

**Must NOT do**:
- 不实现IMAP IDLE实时推送
- 不同步附件内容
- 不实现邮件规则/过滤器

**Recommended Agent Profile**:
- **Category**: `ultrabrain`
  - Reason: IMAP协议复杂，需要处理各种边缘情况和错误恢复
- **Skills**: []
  - 纯后端逻辑，无特殊skill需求

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 3 (with Task 7, 8)
- **Blocks**: Tasks 7, 9
- **Blocked By**: Task 5

**References**:

**imapflow使用模式**:
```typescript
import { ImapFlow } from 'imapflow';

const client = new ImapFlow({
  host: 'imap.example.com',
  port: 993,
  secure: true,
  auth: {
    user: 'user@example.com',
    pass: 'password',
    // 或 OAuth2
    accessToken: 'oauth2_token',
  },
  logger: false,
});

// 连接并获取邮件
await client.connect();

// 获取文件夹列表
const folders = await client.list();

// 选择文件夹
const mailbox = await client.mailboxOpen('INBOX');

// 增量获取（UID大于已知最大值）
for await (const message of client.fetch(`${lastUid}:*`, {
  envelope: true,
  bodyStructure: true,
  source: true,
})) {
  // 处理邮件
}

await client.logout();
```

**会话分组逻辑**:
```typescript
// 基于 References 和 In-Reply-To 头部
function getThreadId(headers: ParsedMail): string {
  const references = headers.references || [];
  const inReplyTo = headers.inReplyTo;
  
  // 使用第一个reference作为thread_id
  if (references.length > 0) {
    return references[0];
  }
  if (inReplyTo) {
    return inReplyTo;
  }
  // 新会话使用自己的Message-ID
  return headers.messageId;
}
```

**同步限制**:
- 初次同步: 最近1000封或3个月
- 增量同步: 仅UID大于本地最大值的邮件
- 单邮箱限制1个IMAP连接

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 邮件同步成功
  Tool: Bash (curl)
  Preconditions: 已添加有效邮箱账户
  Steps:
    1. curl -s -X POST -b cookies.txt http://localhost:3000/api/sync/[accountId]
    2. Wait for: 同步完成（可能需要轮询状态）
    3. curl -s -b cookies.txt "http://localhost:3000/api/emails?accountId=[id]&folder=INBOX&limit=10"
    4. Assert: HTTP status 200
    5. Assert: 返回邮件数组
    6. Assert: 每封邮件包含 id, subject, from, date
  Expected Result: 邮件同步并可查询
  Evidence: 响应体保存

Scenario: 增量同步仅拉取新邮件
  Tool: Bash (curl)
  Preconditions: 已完成首次同步
  Steps:
    1. 记录当前邮件数量
    2. curl -s -X POST -b cookies.txt http://localhost:3000/api/sync/[accountId]
    3. 检查同步日志
    4. Assert: 日志显示"增量同步"或"无新邮件"
  Expected Result: 增量同步正常工作
  Evidence: 同步日志保存

Scenario: 文件夹列表正确识别
  Tool: Bash (curl)
  Preconditions: 已同步邮箱
  Steps:
    1. curl -s -b cookies.txt "http://localhost:3000/api/folders?accountId=[id]"
    2. Assert: 返回文件夹数组
    3. Assert: 包含 inbox 类型的文件夹
    4. Assert: 包含 sent 类型的文件夹（如有）
  Expected Result: 文件夹正确分类
  Evidence: 响应体保存

Scenario: 会话分组正确
  Tool: Bash (curl)
  Preconditions: 邮箱中有邮件会话
  Steps:
    1. curl -s -b cookies.txt "http://localhost:3000/api/emails?accountId=[id]&folder=INBOX&grouped=true"
    2. Assert: 相同thread_id的邮件在一起
  Expected Result: 会话正确分组
  Evidence: 响应体保存
```

**Commit**: YES
- Message: `feat(sync): 实现IMAP邮件同步引擎`
- Files: `src/lib/mail/imap.ts, src/lib/mail/sync.ts, src/app/api/sync/*, src/app/api/emails/*`

---

### Task 7: 邮件阅读界面

**What to do**:
- 实现三栏式布局（左侧导航/中间列表/右侧详情）
- 左侧栏：邮箱列表+文件夹树
- 中间栏：邮件列表（信息丰富型）
- 右侧栏：邮件详情阅读
- 聚合收件箱（所有邮箱）
- 单独邮箱视图切换
- 邮件会话展开
- 响应式布局（移动端）
- HTML邮件安全渲染（DOMPurify + iframe）
- 附件列表展示和下载

**Must NOT do**:
- 不加载邮件中的外部图片（隐私追踪）
- 不实现附件预览（Office/PDF）
- 不实现收件箱之外的自动规则

**Recommended Agent Profile**:
- **Category**: `visual-engineering`
  - Reason: 复杂的三栏布局和响应式设计需要精细的UI工作
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 核心邮件界面需要优秀的UX

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 3 (with Task 6, 8)
- **Blocks**: Task 11
- **Blocked By**: Task 6

**References**:

**三栏布局参考**:
```tsx
// src/app/(main)/mail/layout.tsx
export default function MailLayout({ children }) {
  return (
    <div className="flex h-screen">
      {/* 左侧栏 - 邮箱/文件夹 */}
      <aside className="w-64 border-r hidden md:block">
        <AccountSidebar />
      </aside>
      
      {/* 中间栏 - 邮件列表 */}
      <div className="w-80 border-r flex-shrink-0">
        <EmailList />
      </div>
      
      {/* 右侧栏 - 邮件详情 */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
```

**邮件列表项组件**:
```tsx
// 信息丰富型邮件列表项
interface EmailItemProps {
  email: {
    id: string;
    fromName: string;
    fromAddress: string;
    subject: string;
    snippet: string;
    date: number;
    isRead: boolean;
    isStarred: boolean;
    hasAttachments: boolean;
    threadCount?: number;
  };
}
```

**HTML邮件安全渲染**:
```typescript
import DOMPurify from 'dompurify';

// 清理HTML内容
const cleanHtml = DOMPurify.sanitize(bodyHtml, {
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
  FORBID_ATTR: ['onerror', 'onclick', 'onload'],
  ALLOW_DATA_ATTR: false,
});

// 使用srcdoc在iframe中渲染
<iframe
  sandbox="allow-same-origin"
  srcDoc={cleanHtml}
  className="w-full h-full border-0"
/>
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 三栏布局正确渲染
  Tool: Playwright (playwright skill)
  Preconditions: 已登录，已有邮件
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. Wait for: 页面加载完成
    3. Assert: 左侧栏可见（邮箱列表）
    4. Assert: 中间栏可见（邮件列表）
    5. Assert: 右侧栏可见（邮件详情或空状态）
    6. Screenshot: .sisyphus/evidence/task-7-three-column.png
  Expected Result: 三栏布局正确显示
  Evidence: .sisyphus/evidence/task-7-three-column.png

Scenario: 邮件列表加载
  Tool: Playwright (playwright skill)
  Preconditions: 已登录，已同步邮件
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. Wait for: 邮件列表加载
    3. Assert: 至少显示一封邮件
    4. Assert: 每封邮件显示发件人、标题、摘要、时间
    5. Screenshot: .sisyphus/evidence/task-7-email-list.png
  Expected Result: 邮件列表正确显示
  Evidence: .sisyphus/evidence/task-7-email-list.png

Scenario: 点击邮件显示详情
  Tool: Playwright (playwright skill)
  Preconditions: 邮件列表已加载
  Steps:
    1. Click: 第一封邮件
    2. Wait for: 右侧栏内容更新
    3. Assert: 显示邮件标题
    4. Assert: 显示发件人信息
    5. Assert: 显示邮件正文
    6. Screenshot: .sisyphus/evidence/task-7-email-detail.png
  Expected Result: 邮件详情正确显示
  Evidence: .sisyphus/evidence/task-7-email-detail.png

Scenario: 切换邮箱视图
  Tool: Playwright (playwright skill)
  Preconditions: 已添加多个邮箱
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. 点击左侧栏"聚合收件箱"
    3. Assert: 显示所有邮箱的邮件
    4. 点击具体邮箱名称
    5. Assert: 仅显示该邮箱的邮件
    6. Screenshot: .sisyphus/evidence/task-7-switch-account.png
  Expected Result: 邮箱视图切换正常
  Evidence: .sisyphus/evidence/task-7-switch-account.png

Scenario: 响应式移动端布局
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Set viewport: { width: 375, height: 667 } (iPhone SE)
    2. Navigate to: http://localhost:3000/mail
    3. Assert: 左侧栏隐藏或可折叠
    4. Assert: 邮件列表全屏显示
    5. Click: 一封邮件
    6. Assert: 邮件详情全屏显示
    7. Screenshot: .sisyphus/evidence/task-7-mobile.png
  Expected Result: 移动端布局正确适配
  Evidence: .sisyphus/evidence/task-7-mobile.png

Scenario: HTML邮件安全渲染
  Tool: Playwright (playwright skill)
  Preconditions: 存在HTML格式邮件
  Steps:
    1. 打开HTML邮件
    2. Assert: 邮件内容在iframe中渲染
    3. Assert: 不执行任何脚本
    4. Assert: 外部图片不自动加载
    5. Screenshot: .sisyphus/evidence/task-7-html-safe.png
  Expected Result: HTML邮件安全显示
  Evidence: .sisyphus/evidence/task-7-html-safe.png
```

**Commit**: YES
- Message: `feat(ui): 实现三栏式邮件阅读界面`
- Files: `src/app/(main)/mail/*, src/components/mail/*`

---

### Task 8: 邮件撰写和发送

**What to do**:
- 安装 nodemailer 和 tiptap (富文本编辑器)
- 实现邮件撰写页面/抽屉
- 富文本编辑器（加粗、斜体、列表、链接等）
- 附件上传功能
- 发送邮件API (`/api/send`)
- 回复功能（引用原邮件）
- 转发功能
- 保存草稿（本地）

**Must NOT do**:
- 不实现草稿同步到服务器
- 不实现邮件模板
- 不实现定时发送

**Recommended Agent Profile**:
- **Category**: `visual-engineering`
  - Reason: 富文本编辑器集成需要精细的UI工作
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 邮件撰写需要良好的编辑体验

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 3 (with Task 6, 7)
- **Blocks**: Task 11
- **Blocked By**: Task 5

**References**:

**nodemailer使用**:
```typescript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: account.smtpHost,
  port: account.smtpPort,
  secure: account.smtpSecure,
  auth: {
    user: account.email,
    pass: decryptedPassword,
    // 或 OAuth2
    type: 'OAuth2',
    accessToken: account.oauth2AccessToken,
  },
});

await transporter.sendMail({
  from: `"${account.name}" <${account.email}>`,
  to: 'recipient@example.com',
  subject: '邮件主题',
  text: '纯文本内容',
  html: '<p>HTML内容</p>',
  attachments: [
    {
      filename: 'attachment.pdf',
      content: fileBuffer,
    },
  ],
  // 回复时设置
  inReplyTo: originalMessageId,
  references: [originalMessageId, ...originalReferences],
});
```

**Tiptap编辑器配置**:
```typescript
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

const editor = useEditor({
  extensions: [
    StarterKit,
    Link.configure({ openOnClick: false }),
    Placeholder.configure({ placeholder: '撰写邮件内容...' }),
  ],
});
```

**附件限制**:
- 单个附件最大: 10MB
- 总附件最大: 25MB
- 允许类型: 常见文档、图片、压缩包

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 打开邮件撰写界面
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. Click: "写邮件" 按钮
    3. Wait for: 撰写界面显示
    4. Assert: 显示收件人输入框
    5. Assert: 显示主题输入框
    6. Assert: 显示富文本编辑器
    7. Screenshot: .sisyphus/evidence/task-8-compose.png
  Expected Result: 撰写界面正确显示
  Evidence: .sisyphus/evidence/task-8-compose.png

Scenario: 发送纯文本邮件
  Tool: Playwright (playwright skill)
  Preconditions: 已登录，已配置邮箱
  Steps:
    1. 打开撰写界面
    2. 选择发件邮箱
    3. Fill: 收件人 → "test@example.com"
    4. Fill: 主题 → "测试邮件"
    5. 在编辑器中输入: "这是测试内容"
    6. Click: "发送" 按钮
    7. Wait for: 发送成功提示
    8. Screenshot: .sisyphus/evidence/task-8-send-success.png
  Expected Result: 邮件发送成功
  Evidence: .sisyphus/evidence/task-8-send-success.png

Scenario: 富文本编辑功能
  Tool: Playwright (playwright skill)
  Preconditions: 撰写界面已打开
  Steps:
    1. 选中文本
    2. Click: 加粗按钮
    3. Assert: 文本变为加粗
    4. Click: 添加链接按钮
    5. 输入URL
    6. Assert: 链接已添加
    7. Screenshot: .sisyphus/evidence/task-8-rich-text.png
  Expected Result: 富文本编辑功能正常
  Evidence: .sisyphus/evidence/task-8-rich-text.png

Scenario: 上传附件
  Tool: Playwright (playwright skill)
  Preconditions: 撰写界面已打开
  Steps:
    1. Click: "添加附件" 按钮
    2. 上传测试文件 (< 10MB)
    3. Wait for: 附件显示在列表中
    4. Assert: 显示文件名和大小
    5. Screenshot: .sisyphus/evidence/task-8-attachment.png
  Expected Result: 附件上传成功
  Evidence: .sisyphus/evidence/task-8-attachment.png

Scenario: 回复邮件
  Tool: Playwright (playwright skill)
  Preconditions: 已打开一封邮件
  Steps:
    1. Click: "回复" 按钮
    2. Wait for: 撰写界面显示
    3. Assert: 收件人已填充为原发件人
    4. Assert: 主题已填充 "Re: 原主题"
    5. Assert: 编辑器包含引用的原邮件
    6. Screenshot: .sisyphus/evidence/task-8-reply.png
  Expected Result: 回复界面正确预填
  Evidence: .sisyphus/evidence/task-8-reply.png

Scenario: 发送API正常
  Tool: Bash (curl)
  Preconditions: 已登录
  Steps:
    1. curl -s -X POST -b cookies.txt \
         -H "Content-Type: application/json" \
         -d '{"accountId":"[id]","to":"test@example.com","subject":"API测试","text":"测试内容"}' \
         http://localhost:3000/api/send
    2. Assert: HTTP status 200
    3. Assert: 返回 {"success": true}
  Expected Result: 发送API正常工作
  Evidence: 响应体保存
```

**Commit**: YES
- Message: `feat(compose): 实现邮件撰写和发送功能`
- Files: `src/app/(main)/compose/*, src/components/mail/compose/*, src/app/api/send/*`

---

### Task 9: 全文搜索

**What to do**:
- 配置 SQLite FTS5 触发器（自动索引）
- 实现搜索API (`/api/search`)
- 搜索界面（搜索框+结果列表）
- 支持搜索：标题、发件人、正文
- 高亮匹配结果
- 按邮箱/文件夹过滤

**Must NOT do**:
- 不实现分词/拼音搜索
- 不实现搜索历史
- 不实现高级搜索语法

**Recommended Agent Profile**:
- **Category**: `quick`
  - Reason: SQLite FTS5是内置功能，实现相对简单
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 搜索界面需要良好的UX

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 4 (with Task 10)
- **Blocks**: Task 11
- **Blocked By**: Task 6

**References**:

**FTS5触发器**:
```sql
-- 插入时自动索引
CREATE TRIGGER emails_ai AFTER INSERT ON emails BEGIN
  INSERT INTO emails_fts(rowid, subject, from_address, from_name, body_text)
  VALUES (new.rowid, new.subject, new.from_address, new.from_name, new.body_text);
END;

-- 删除时移除索引
CREATE TRIGGER emails_ad AFTER DELETE ON emails BEGIN
  INSERT INTO emails_fts(emails_fts, rowid, subject, from_address, from_name, body_text)
  VALUES('delete', old.rowid, old.subject, old.from_address, old.from_name, old.body_text);
END;

-- 更新时重建索引
CREATE TRIGGER emails_au AFTER UPDATE ON emails BEGIN
  INSERT INTO emails_fts(emails_fts, rowid, subject, from_address, from_name, body_text)
  VALUES('delete', old.rowid, old.subject, old.from_address, old.from_name, old.body_text);
  INSERT INTO emails_fts(rowid, subject, from_address, from_name, body_text)
  VALUES (new.rowid, new.subject, new.from_address, new.from_name, new.body_text);
END;
```

**搜索查询**:
```sql
SELECT e.*, 
       snippet(emails_fts, 0, '<mark>', '</mark>', '...', 20) as subject_highlight,
       snippet(emails_fts, 3, '<mark>', '</mark>', '...', 50) as body_highlight
FROM emails e
JOIN emails_fts ON e.rowid = emails_fts.rowid
WHERE emails_fts MATCH ?
ORDER BY rank
LIMIT 50;
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 搜索返回匹配结果
  Tool: Bash (curl)
  Preconditions: 已同步邮件
  Steps:
    1. curl -s -b cookies.txt "http://localhost:3000/api/search?q=测试"
    2. Assert: HTTP status 200
    3. Assert: 返回邮件数组
    4. Assert: 结果包含高亮片段
  Expected Result: 搜索正常返回结果
  Evidence: 响应体保存

Scenario: 搜索界面交互
  Tool: Playwright (playwright skill)
  Preconditions: 已登录，已同步邮件
  Steps:
    1. Navigate to: http://localhost:3000/mail
    2. Click: 搜索框
    3. Fill: 搜索框 → "关键词"
    4. Press: Enter
    5. Wait for: 搜索结果加载
    6. Assert: 显示匹配的邮件列表
    7. Screenshot: .sisyphus/evidence/task-9-search-results.png
  Expected Result: 搜索界面正常工作
  Evidence: .sisyphus/evidence/task-9-search-results.png

Scenario: 搜索结果高亮
  Tool: Playwright (playwright skill)
  Preconditions: 搜索返回结果
  Steps:
    1. 查看搜索结果列表
    2. Assert: 匹配的关键词被高亮显示
    3. Screenshot: .sisyphus/evidence/task-9-highlight.png
  Expected Result: 关键词高亮显示
  Evidence: .sisyphus/evidence/task-9-highlight.png
```

**Commit**: YES
- Message: `feat(search): 实现全文搜索功能`
- Files: `src/app/api/search/*, src/components/mail/search/*`

---

### Task 10: 后台管理系统

**What to do**:
- 后台管理入口 (`/admin`)
- **邮箱账户管理**: 列表/添加/编辑/删除/测试连接
- **同步设置**: 同步频率、同步范围（天数）、文件夹选择
- **通知设置**: 新邮件提醒开关、提示音选择
- **界面个性化**: 主题切换、布局选项（紧凑/舒适）
- **安全设置**: 修改密码、会话管理、清除所有会话
- **系统设置**: 数据库备份下载、日志查看、系统信息、清除缓存

**Must NOT do**:
- 不实现两步验证
- 不实现远程备份
- 不实现自动更新

**Recommended Agent Profile**:
- **Category**: `visual-engineering`
  - Reason: 后台管理需要多个设置面板的UI设计
- **Skills**: [`frontend-ui-ux`]
  - `frontend-ui-ux`: 后台管理需要清晰的导航和表单

**Parallelization**:
- **Can Run In Parallel**: YES
- **Parallel Group**: Wave 4 (with Task 9)
- **Blocks**: Task 11
- **Blocked By**: Task 5

**References**:

**后台路由结构**:
```
/admin
├── /admin/accounts        # 邮箱账户管理
├── /admin/sync            # 同步设置
├── /admin/notifications   # 通知设置
├── /admin/appearance      # 界面个性化
├── /admin/security        # 安全设置
└── /admin/system          # 系统设置
```

**设置项数据结构**:
```typescript
// settings表中的key列表
const SETTINGS_KEYS = {
  // 同步设置
  'sync.interval': '15',           // 分钟
  'sync.daysToSync': '30',         // 天数
  'sync.foldersToSync': 'all',     // all | selected
  
  // 通知设置
  'notification.enabled': 'true',
  'notification.sound': 'default',
  
  // 界面设置
  'appearance.theme': 'system',    // light | dark | system
  'appearance.density': 'comfortable', // comfortable | compact
  
  // 系统设置
  'system.appName': '邮箱聚合',
};
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: 后台管理首页
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/admin
    2. Wait for: 页面加载完成
    3. Assert: 显示6个设置模块入口
    4. Screenshot: .sisyphus/evidence/task-10-admin-home.png
  Expected Result: 后台首页正确显示
  Evidence: .sisyphus/evidence/task-10-admin-home.png

Scenario: 修改同步设置
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/admin/sync
    2. 修改同步频率为 30 分钟
    3. Click: "保存" 按钮
    4. Wait for: 保存成功提示
    5. 刷新页面
    6. Assert: 同步频率显示为 30 分钟
    7. Screenshot: .sisyphus/evidence/task-10-sync-settings.png
  Expected Result: 设置保存成功
  Evidence: .sisyphus/evidence/task-10-sync-settings.png

Scenario: 切换主题
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/admin/appearance
    2. Click: "深色" 主题选项
    3. Assert: 页面立即切换为深色主题
    4. Screenshot: .sisyphus/evidence/task-10-dark-theme.png
  Expected Result: 主题切换生效
  Evidence: .sisyphus/evidence/task-10-dark-theme.png

Scenario: 下载数据库备份
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/admin/system
    2. Click: "下载备份" 按钮
    3. Wait for: 文件下载
    4. Assert: 下载的文件是SQLite数据库
  Expected Result: 备份下载成功
  Evidence: 下载文件检查

Scenario: 修改访问密码
  Tool: Playwright (playwright skill)
  Preconditions: 已登录
  Steps:
    1. Navigate to: http://localhost:3000/admin/security
    2. Fill: 当前密码 → "Admin123!"
    3. Fill: 新密码 → "NewPass456!"
    4. Fill: 确认新密码 → "NewPass456!"
    5. Click: "修改密码" 按钮
    6. Wait for: 成功提示
    7. 退出登录
    8. 使用新密码登录
    9. Assert: 登录成功
  Expected Result: 密码修改成功
  Evidence: .sisyphus/evidence/task-10-password-change.png

Scenario: 设置API正常
  Tool: Bash (curl)
  Preconditions: 已登录
  Steps:
    1. curl -s -b cookies.txt http://localhost:3000/api/settings
    2. Assert: HTTP status 200
    3. Assert: 返回设置对象
    4. curl -s -X PATCH -b cookies.txt \
         -H "Content-Type: application/json" \
         -d '{"key":"appearance.theme","value":"dark"}' \
         http://localhost:3000/api/settings
    5. Assert: HTTP status 200
  Expected Result: 设置API正常工作
  Evidence: 响应体保存
```

**Commit**: YES
- Message: `feat(admin): 实现后台管理系统`
- Files: `src/app/admin/*, src/components/admin/*, src/app/api/settings/*`

---

### Task 11: 最终集成和部署测试

**What to do**:
- 集成所有模块
- 端到端测试完整流程
- Docker Compose生产配置优化
- 健康检查端点
- README文档编写
- 修复集成问题

**Must NOT do**:
- 不创建详细的用户手册
- 不实现自动更新机制

**Recommended Agent Profile**:
- **Category**: `deep`
  - Reason: 需要深入测试所有功能的集成
- **Skills**: [`playwright`, `frontend-ui-ux`]
  - `playwright`: 端到端测试需要浏览器自动化
  - `frontend-ui-ux`: 可能需要修复UI问题

**Parallelization**:
- **Can Run In Parallel**: NO
- **Parallel Group**: Sequential (final)
- **Blocks**: None
- **Blocked By**: Tasks 7, 8, 9, 10

**References**:

**健康检查端点**:
```typescript
// src/app/api/health/route.ts
export async function GET() {
  const db = getDatabase();
  try {
    db.exec('SELECT 1');
    return Response.json({ status: 'ok', timestamp: Date.now() });
  } catch {
    return Response.json({ status: 'error' }, { status: 500 });
  }
}
```

**docker-compose.yml生产优化**:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

**Acceptance Criteria**:

**Agent-Executed QA Scenarios**:

```
Scenario: Docker Compose完整部署
  Tool: Bash
  Preconditions: Docker已安装
  Steps:
    1. docker-compose down -v (清理)
    2. docker-compose build
    3. docker-compose up -d
    4. sleep 30 (等待启动)
    5. curl -s http://localhost:3000/api/health
    6. Assert: {"status":"ok"}
  Expected Result: 容器正常运行
  Evidence: 命令输出保存

Scenario: 完整用户流程 - 全新安装到发送邮件
  Tool: Playwright (playwright skill)
  Preconditions: 全新Docker部署
  Steps:
    1. Navigate to: http://localhost:3000
    2. Assert: 重定向到安装向导
    3. 完成安装向导（设置密码）
    4. 登录系统
    5. 进入后台添加邮箱
    6. 等待邮件同步
    7. Navigate to: /mail
    8. Assert: 显示邮件列表
    9. 打开一封邮件
    10. 点击回复
    11. 发送回复邮件
    12. Assert: 发送成功
    13. Screenshot: .sisyphus/evidence/task-11-full-flow.png
  Expected Result: 完整流程无错误
  Evidence: .sisyphus/evidence/task-11-full-flow.png

Scenario: 响应式全面测试
  Tool: Playwright (playwright skill)
  Preconditions: 系统已配置
  Steps:
    1. 测试桌面 (1920x1080)
    2. 测试平板 (768x1024)
    3. 测试手机 (375x667)
    4. 每种尺寸检查主要页面
    5. Assert: 所有尺寸布局正确
  Expected Result: 响应式适配完整
  Evidence: 多尺寸截图保存

Scenario: 健康检查持续可用
  Tool: Bash
  Preconditions: 容器运行中
  Steps:
    1. for i in {1..5}; do curl -s http://localhost:3000/api/health; sleep 2; done
    2. Assert: 所有请求返回 {"status":"ok"}
  Expected Result: 健康检查稳定
  Evidence: 命令输出保存
```

**Commit**: YES
- Message: `feat(release): 完成集成测试和部署配置`
- Files: `docker-compose.yml, README.md, src/app/api/health/*`

---

## Commit Strategy

| 完成Task后 | 提交信息 | 主要文件 | 验证命令 |
|------------|----------|----------|----------|
| 1 | `feat(init): 初始化Next.js项目和Docker配置` | package.json, Dockerfile | docker-compose build |
| 2 | `feat(db): 数据库Schema设计和初始化` | src/lib/db/* | npm run db:init |
| 3 | `feat(setup): 实现Web安装向导流程` | src/app/setup/* | Playwright测试 |
| 4 | `feat(auth): 实现单用户认证系统` | src/lib/auth/* | Playwright测试 |
| 5 | `feat(accounts): 实现邮箱账户管理和OAuth2` | src/app/api/accounts/* | curl测试 |
| 6 | `feat(sync): 实现IMAP邮件同步引擎` | src/lib/mail/* | curl测试 |
| 7 | `feat(ui): 实现三栏式邮件阅读界面` | src/app/(main)/mail/* | Playwright测试 |
| 8 | `feat(compose): 实现邮件撰写和发送功能` | src/app/(main)/compose/* | curl + Playwright |
| 9 | `feat(search): 实现全文搜索功能` | src/app/api/search/* | curl测试 |
| 10 | `feat(admin): 实现后台管理系统` | src/app/admin/* | Playwright测试 |
| 11 | `feat(release): 完成集成测试和部署配置` | docker-compose.yml, README.md | 全流程测试 |

---

## Success Criteria

### 验证命令
```bash
# 1. Docker部署
docker-compose up -d

# 2. 健康检查
curl http://localhost:3000/api/health
# Expected: {"status":"ok"}

# 3. 首次访问重定向
curl -sI http://localhost:3000 | grep Location
# Expected: /setup

# 4. API可用性
curl http://localhost:3000/api/accounts
# Expected: JSON array
```

### 最终检查清单
- [ ] Docker Compose一键启动成功
- [ ] 首次访问自动进入安装向导
- [ ] 可添加IMAP邮箱（密码认证）
- [ ] 可添加Gmail/Outlook（OAuth2）
- [ ] 邮件同步正常
- [ ] 聚合收件箱显示所有邮箱邮件
- [ ] 单独邮箱视图切换正常
- [ ] 邮件会话分组正确
- [ ] 可发送邮件（纯文本+富文本+附件）
- [ ] 回复/转发功能正常
- [ ] 全文搜索可用
- [ ] 后台6大模块全部可用
- [ ] 亮暗主题切换正常
- [ ] 响应式布局在手机上可用
- [ ] 所有API返回正确
