# CLAUDE.md — AI圆桌项目工作说明

> 本文件供 Claude Code 阅读，用于理解项目背景、约定和工作规则。
> 开始任何任务前，请先读完本文件和 `docs/PRD.md`。

---

## 项目简介

AI圆桌是一个个人使用的多 Agent 圆桌讨论工具。用户发出话题后，多个预设好的 AI Agent 依次发言、互相辩论，帮助用户从不同角度反思问题。

- **部署**：Vercel（Next.js App Router）
- **存储**：浏览器 localStorage（无后端数据库）
- **认证**：单一访问密码（环境变量 `ACCESS_PASSWORD`）
- **设计风格**：Luminous Glassmorphism（详见 `docs/PRD.md` 第四章）

---

## 开始前必读的文件

| 文件 | 说明 |
|------|------|
| `docs/PRD.md` | 完整产品需求、交互原型、设计规范、数据结构、API设计 |
| `UI_reference/` | 三个页面的 HTML 参考实现和截图，实现 UI 时以此为视觉基准 |
| `.env.local.example` | 环境变量模板 |

---

## 技术约定

### 语言与框架
- TypeScript 全栈，禁止使用 `any` 类型
- Next.js 14 App Router，不使用 Pages Router
- 所有 AI 流式接口使用 Edge Runtime（`export const runtime = 'edge'`）

### 文件命名
- 组件文件：PascalCase（`AgentMessage.tsx`）
- 工具/钩子文件：camelCase（`useAgents.ts`、`storage.ts`）
- 页面文件：固定为 `page.tsx`

### 样式规则
- **只用 Tailwind CSS**，不写内联 style，除非是动态颜色（Agent 颜色通过 `style={{ color: agent.color }}` 传入）
- 全局 CSS 工具类（`.glass-card`、`.glass-panel`、`.mesh-bg` 等）写在 `app/globals.css`，不要在组件内重复定义
- Tailwind 主题配置完整写在 `tailwind.config.ts`，不要在组件内硬编码色值
- 禁止使用 `!important`

### 组件规则
- 所有客户端组件顶部加 `'use client'`
- 服务端组件（API Route）不加
- 组件保持单一职责，不要把业务逻辑写进 UI 组件

### 数据存储
- localStorage 的所有读写操作统一经过 `lib/storage.ts`，不要在组件内直接调用 `localStorage`
- API Key 存储前需做简单混淆（btoa），不明文存储

---

## 页面结构

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | Arena | 对话主界面 |
| `/agents` | Agents | Agent 管理 |
| `/archive` | Archive | 历史记录 |
| `/api-keys` | API Keys | API Key 管理 |

所有页面共用 `layout.tsx` 中的 `TopBar`、`Sidebar`、`PasswordGate`。

---

## API 路由

| 路由 | 方法 | Runtime | 说明 |
|------|------|---------|------|
| `/api/auth` | POST | Node | 密码验证 |
| `/api/chat` | POST | **Edge** | AI 流式对话 |
| `/api/search` | POST | Node | Tavily 搜索代理 |

---

## 禁止事项

- **不要**引入新的 UI 组件库（已用 shadcn/ui + Tailwind，不要加 antd、MUI 等）
- **不要**新增后端数据库（项目设计为纯 localStorage）
- **不要**在 `/api/chat` 以外的地方直接调用 AI 接口
- **不要**将 API Key 打印到 console 或写入日志
- **不要**修改 `tailwind.config.ts` 中的色板（颜色 token 由设计系统决定）
- **不要**跳过 `PasswordGate` 的验证逻辑

---

## 实现新功能的检查清单

在实现任何功能前，按顺序检查：

1. `docs/PRD.md` 中该功能的描述是否读完？（数据结构、交互流程、兜底策略）
2. 涉及的 TypeScript 类型是否已在 `lib/types.ts` 定义？
3. 涉及的 localStorage 操作是否走 `lib/storage.ts`？
4. UI 样式是否与 `UI_reference/` 中的参考一致？
5. 是否覆盖了 `docs/PRD.md` 第九章对应的兜底场景？

---

## 本地开发

```bash
npm install
cp .env.local.example .env.local
# 编辑 .env.local，填入 ACCESS_PASSWORD
npm run dev
# 访问 http://localhost:3000

# 如果遇到静态资源 404（webpack 缓存损坏），清缓存重启：
npm run dev:clean
```
