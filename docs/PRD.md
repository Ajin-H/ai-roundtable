# AI圆桌讨论助手 — 产品需求文档（PRD）

> 本文档供 Claude Code 阅读，用于项目开发与版本功能维护。
> 文档语言：中文；代码变量、注释、文件命名：英文。

---

## 一、产品概述

### 1.1 一句话定义

| 项目 | 内容 |
|------|------|
| 产品名称 | AI圆桌 |
| 使用者 | 个人独立使用 |
| 访问方式 | Vercel 部署，浏览器打开，手机电脑均可 |
| 核心价值 | 多个不同角色的 AI Agent 对同一话题讨论与辩论，帮助用户从多角度反思问题 |
| 界面语言 | 中文 |
| 认证方式 | 单一访问密码（无账号系统） |

### 1.2 目标用户画像

- **唯一用户：** 产品作者本人（独立使用，非协作场景）
- **技术背景：** 不会写代码，但能完成 Vercel 部署、API Key 申请等基础配置操作
- **使用习惯：**
  - 习惯通过对话与 AI 交流
  - 偏好深度思考、需要外部视角辅助决策
  - 设备覆盖手机和电脑，需要随时打开使用
- **使用动机：** 单一 AI 对话过于"附和"，希望通过模拟多人讨论获得更立体、更具批判性的反馈

### 1.3 产品定位与价值主张

**是什么：** 一个个人化的、模拟多角色专家圆桌会议的对话工具。

**解决什么：**
- 单一 AI 输出趋于中庸、容易顺着用户思路走
- 重要决策缺乏不同视角的碰撞
- 想要"被反驳"以检验自己的想法是否站得住脚

**不是什么：**
- 不是团队协作工具（无多用户）
- 不是知识管理工具（不做笔记/标签/搜索历史）
- 不是通用 AI 助手（不追求覆盖所有场景，专注"多角色讨论"这一形态）

### 1.4 设计原则

| 原则 | 含义 |
|------|------|
| 个人优先 | 所有功能围绕单人使用场景设计，不为多用户预留接口 |
| 数据本地 | 用户数据（对话、Agent 配置、API Key）默认存浏览器，不依赖云端账号 |
| 简洁优先 | 界面极简，减少干扰；功能上"够用"即可，不堆砌 |
| 用户掌控 | 节奏、Agent、API、密码全部由用户自主配置，产品不做强制默认 |
| 透明可见 | 搜索调用、Key 来源、错误状态等都对用户清晰可见，不黑盒 |

### 1.5 关键术语表

| 术语 | 定义 |
|------|------|
| Agent | 一个具有独立角色、提示词、AI 模型配置的对话参与者 |
| 圆桌 | 一次多 Agent 共同参与的对话会话，对应一条历史记录 |
| 初始轮（initial） | 用户发出新消息后，所有启用 Agent 的第一轮发言 |
| 辩论轮（debate） | 用户点击「继续辩论」后触发的额外发言轮，Agent 基于已有发言进行反驳/补充 |
| 上下文 | 发送给某个 Agent 的完整历史信息，包含用户消息和所有 Agent 历史发言 |
| @点名 | Agent 在发言中以 `@对方名字` 直接指向某位参与者的语法 |
| 供应商 | 提供大模型 API 的服务商（DeepSeek / 千问 / OpenAI） |
| 工具调用 | Agent 通过 Function Calling 协议自主调用搜索等外部功能 |

### 1.6 成功标准

本项目为个人作品，不追求商业指标，"做成"的标准如下：

| 维度 | 标准 |
|------|------|
| 功能完成度 | F1–F7 全部 P0 功能可用 |
| 部署可用性 | 在 Vercel 一键部署成功，手机和电脑浏览器均可正常打开 |
| 自用频率 | 作者本人在遇到需要思考/决策时主动想起并打开使用 |
| 体验流畅度 | 一次完整圆桌讨论（含 1 次辩论）从输入到输出无明显卡顿、错误中断 |
| 可维护性 | 后续 Claude Code 可基于本 PRD 直接迭代功能，无需作者解释额外背景 |

### 1.7 版本规划

| 版本 | 内容 | 状态 |
|------|------|------|
| V1.0 | F1–F7 全部 P0 功能；3 个预置 Agent；DeepSeek/千问/OpenAI 三家供应商；Tavily 搜索 | 当前版本 |
| V1.1 | Agent 配置导入/导出；删除二次确认；消息复制；模型清单扩充 | 待规划 |
| V1.2 | 移动端布局优化；上下文长度管理（自动截断/摘要）；空状态与加载态精修 | 待规划 |
| V2.0 | 暗色模式；对话导出（Markdown）；可选云同步 | 远期 |

---

## 二、功能清单

| 编号 | 功能 | 优先级 |
|------|------|--------|
| F1 | 圆桌对话 | P0 |
| F2 | Agent 管理（增删改查） | P0 |
| F3 | 辩论模式 + @ 点名 | P0 |
| F4 | 自动搜索（Tavily） | P0 |
| F5 | 历史记录 | P0 |
| F6 | 访问密码保护 | P0 |
| F7 | API Key 管理 | P0 |

---

## 三、原型交互描述

### 3.1 密码验证页

用户首次打开或关闭标签页后重新访问时显示，验证通过后跳转主界面。

```
┌─────────────────────────────────────┐
│                                     │
│           🔒 AI圆桌                  │
│                                     │
│      请输入访问密码以继续             │
│                                     │
│      ┌───────────────────────┐      │
│      │  ••••••••             │      │
│      └───────────────────────┘      │
│                                     │
│           [ 确认进入 ]               │
│                                     │
│      密码错误时显示红色提示文字       │
│                                     │
└─────────────────────────────────────┘
```

**交互细节：**
- 输入框自动聚焦
- 按 Enter 键可直接提交
- 密码错误：输入框变红，显示「密码错误，请重试」
- 验证通过：会话期间不再验证（sessionStorage 标记）

---

### 3.2 主界面布局（Arena 页）

```
┌──────────────────────────────────────────────────────────────────┐
│  ROUNDTABLE AI      Arena  [Agents]  [Archive]      🔔  👤       │  ← 顶部导航栏（玻璃）
├──────────────────┬───────────────────────────────────────────────┤
│                  │                                               │
│  🤖 Command      │  ┌──────────────────────────────────────────┐ │
│     Center       │  │  🔵 analytics  理性分析师                 │ │
│                  │  │  🔍 已搜索：2024年跳槽薪资数据            │ │
│  [+ 新建对话]    │  │  从数据角度看，当前市场...               │ │
│                  │  └──────────────────────────────────────────┘ │
│  Recent Logs     │                                               │
│  > 关于跳槽…    │  ┌──────────────────────────────────────────┐ │
│  > 产品方向…    │  │  🔴 gavel  魔鬼代言人                     │ │
│  > 人生规划…    │  │  @理性分析师 你的数据忽略了一点...        │ │
│  > 技术选型…    │  └──────────────────────────────────────────┘ │
│                  │                                               │
│  ──────────────  │       [ 🗨 继续辩论 ]  [ ↩ 我来回复 ]         │
│  Support / Docs  │                                               │
│                  ├───────────────────────────────────────────────┤
│                  │  📎  直接输入，开启圆桌...          🎤  [▶]   │
└──────────────────┴───────────────────────────────────────────────┘
```

**布局规则：**
- 顶部导航栏：`sticky top-0`，玻璃效果，内含 Logo + 三个页面 Tab + 图标
- 左侧侧边栏：宽度 `w-72`（288px），`glass-sidebar`，`h-screen sticky`
- 右侧消息区：`flex-1 overflow-y-auto`，最大宽度 `max-w-5xl mx-auto`
- 底部输入栏：固定在底部，不随消息滚动
- 移动端：侧边栏默认收起，通过汉堡菜单展开为遮罩层

---

### 3.3 对话流程交互

**第一轮（用户发送消息后）：**
1. 输入框禁用，发送按钮变为加载态
2. Agent 1 的气泡出现，开始流式打字输出
3. Agent 1 输出完毕，Agent 2 的气泡出现并开始输出
4. 依此类推，直到所有启用的 Agent 输出完毕
5. 底部出现「继续辩论」和「我来回复」按钮
6. 输入框保持禁用

**辩论轮（点击「继续辩论」后）：**
1. 按钮消失，进入新一轮发言
2. 所有 Agent 重新依次输出（可看到全部历史）
3. 输出完毕后再次出现两个按钮

**用户回复（点击「我来回复」后）：**
1. 两个按钮消失
2. 输入框激活，用户可输入
3. 用户发送后回到第一轮流程

**搜索触发时：**
- Agent 输出暂停，显示「🔍 正在搜索...」动画
- 搜索完成后继续输出，结果内嵌在发言中

---

### 3.4 Agents 页 — Agent 管理

与主界面共用顶部导航栏和侧边栏，点击顶部 Tab「Agents」进入。

```
┌──────────────────────────────────────────────────────────────────┐
│  ROUNDTABLE AI    [Arena]   Agents   [Archive]      🔔  👤       │
├──────────────────┬───────────────────────────────────────────────┤
│                  │                                               │
│  🤖 Command      │  Agent Management                             │
│     Center       │  Orchestrate your intelligence collective.    │
│                  │                                    [+ 新建]   │
│  [Arena进入]     │                                               │
│                  │  ┌──────────────────────────────────────────┐ │
│  History         │  │ [analytics图标]  理性分析师  [DeepSeek-V3]│ │
│  Neural Network  │  │ 从逻辑、数据出发分析问题       ● [✏][🗑] │ │
│  API Keys        │  └──────────────────────────────────────────┘ │
│  Settings ←激活  │  ┌──────────────────────────────────────────┐ │
│                  │  │ [gavel图标]  魔鬼代言人  [GPT-4o]         │ │
│                  │  │ 主动质疑主流观点，找漏洞     ● [✏][🗑]   │ │
│                  │  └──────────────────────────────────────────┘ │
│                  │                                               │
│                  │  拖拽卡片可调整发言顺序                        │
└──────────────────┴───────────────────────────────────────────────┘
```

---

### 3.5 Agents 页 — Agent 编辑表单

以弹窗（Modal）或侧滑面板形式出现，不跳转新页面。

```
┌─────────────────────────────────────────────────────┐
│  编辑 Agent                                    [×]  │
│                                                     │
│  名称                                               │
│  ┌─────────────────────────────────────────────┐   │
│  │ 理性分析师                                   │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  头像颜色 & 图标                                    │
│  ● ● ● ● ● ● ●  （7个预设色）                       │
│  选色后自动匹配推荐图标，图标可单独点击切换           │
│  预览：[ analytics图标，蓝色背景圆形 ]               │
│                                                     │
│  角色描述（一句话）                                  │
│  ┌─────────────────────────────────────────────┐   │
│  │ 从逻辑和数据角度分析问题                      │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  系统提示词                                         │
│  ┌─────────────────────────────────────────────┐   │
│  │ 你是一个严谨的分析师，擅长...                 │   │
│  │                                             │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  AI 供应商          模型名称                        │
│  ┌───────────────┐  ┌──────────────────────────┐   │
│  │ DeepSeek   ▾  │  │ deepseek-chat          ▾ │   │
│  └───────────────┘  └──────────────────────────┘   │
│                      （下拉列表 + 自定义输入）       │
│                                                     │
│             [ 取消 ]        [ 保存 ]                │
└─────────────────────────────────────────────────────┘
```

---

### 3.6 Archive 页 — 历史记录

点击顶部 Tab「Archive」进入，展示所有历史对话。

```
┌──────────────────────────────────────────────────────────────────┐
│  ROUNDTABLE AI    [Arena]  [Agents]   Archive       🔔  👤       │
├──────────────────┬───────────────────────────────────────────────┤
│                  │                                               │
│  🤖 Command      │  Archive                                      │
│     Center       │  你的所有圆桌记录                              │
│                  │                                               │
│  History ←激活   │  ┌──────────────────────────────────────────┐ │
│  Neural Network  │  │  关于跳槽的决策          2024-01-15  [🗑] │ │
│  API Keys        │  │  3 Agents · 2 轮辩论                      │ │
│  Settings        │  └──────────────────────────────────────────┘ │
│                  │  ┌──────────────────────────────────────────┐ │
│                  │  │  产品方向选择              2024-01-14 [🗑] │ │
│                  │  │  3 Agents · 1 轮辩论                      │ │
│                  │  └──────────────────────────────────────────┘ │
│                  │                                               │
└──────────────────┴───────────────────────────────────────────────┘
```

### 3.7 API Key 管理页

通过侧边栏「API Keys」导航项进入（独立页面）。

```
┌──────────────────────────────────────────────────────────────────┐
│  ROUNDTABLE AI    [Arena]  [Agents]  [Archive]      🔔  👤       │
├──────────────────┬───────────────────────────────────────────────┤
│  🤖 Command      │                                               │
│     Center       │  🔒 SECURE INFRASTRUCTURE                     │
│                  │  API Key Management                           │
│  History         │  配置你的 API Token 以连接各家 AI 供应商        │
│  Neural Network  │                                               │
│  API Keys ←激活  │  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  Settings        │  │ [hub]    │  │[psychology]  │ [explore]│   │
│                  │  │ OpenAI   │  │ DeepSeek  │  │ Tavily   │   │
│                  │  │ ACTIVE ✓ │  │ NOT SET   │  │ ACTIVE ✓ │   │
│                  │  │          │  │           │  │          │   │
│                  │  │ sk-••••  │  │ ds-...    │  │ tvly-••• │   │
│                  │  │[SAVE KEY]│  │[SAVE KEY] │  │[SAVE KEY]│   │
│                  │  └──────────┘  └──────────┘  └──────────┘   │
│                  │                                               │
│                  │  ┌─────────────────────────────────────────┐  │
│                  │  │ 🔐 端对端本地存储                         │  │
│                  │  │ Key 仅存储在本地浏览器，不上传服务器       │  │
│                  │  └─────────────────────────────────────────┘  │
└──────────────────┴───────────────────────────────────────────────┘
```

**注意：** 千问 Key 也在此页管理，但界面上与 OpenAI/DeepSeek/Tavily 并排（可扩展为4列或换行展示）。

---

## 四、界面设计规范

> 视觉风格：**Luminous Glassmorphism**（发光玻璃拟态）
> 参考文件：`UI_reference/`（含三个页面的 HTML 源码和截图）
> 本章所有样式均直接提炼自参考文件，Claude Code 实现时以本章为准。

---

### 4.1 概览

| 项目 | 值 |
|------|----|
| 视觉主题 | Luminous Glassmorphism |
| 颜色模式 | 固定浅色，不跟随系统 |
| 主字体 | Plus Jakarta Sans（Google Fonts） |
| 图标库 | Material Symbols Outlined（Google Fonts CDN） |
| 组件库 | shadcn/ui + Tailwind CSS（完全自定义主题） |
| 导航页面 | Arena（对话）/ Agents（管理）/ Archive（历史） |

---

### 4.2 Tailwind 主题配置

以下配置完整写入 `tailwind.config.ts`，覆盖默认色板：

```typescript
theme: {
  extend: {
    colors: {
      "primary":                  "#6b38d4",
      "primary-container":        "#8455ef",
      "primary-fixed":            "#e9ddff",
      "primary-fixed-dim":        "#d0bcff",
      "on-primary":               "#ffffff",
      "on-primary-container":     "#fffbff",
      "on-primary-fixed":         "#23005c",
      "on-primary-fixed-variant": "#5516be",
      "secondary":                "#b4136d",
      "secondary-container":      "#fd56a7",
      "secondary-fixed":          "#ffd9e4",
      "secondary-fixed-dim":      "#ffb0cd",
      "on-secondary":             "#ffffff",
      "on-secondary-container":   "#600037",
      "on-secondary-fixed":       "#3e0022",
      "on-secondary-fixed-variant":"#8c0053",
      "tertiary":                 "#994100",
      "tertiary-container":       "#c05400",
      "tertiary-fixed":           "#ffdbca",
      "tertiary-fixed-dim":       "#ffb690",
      "on-tertiary":              "#ffffff",
      "on-tertiary-container":    "#fffbff",
      "on-tertiary-fixed":        "#341100",
      "on-tertiary-fixed-variant":"#783200",
      "surface":                  "#fcf8ff",
      "surface-dim":              "#dad6ff",
      "surface-bright":           "#fcf8ff",
      "surface-container-lowest": "#ffffff",
      "surface-container-low":    "#f6f2ff",
      "surface-container":        "#efebff",
      "surface-container-high":   "#e9e5ff",
      "surface-container-highest":"#e3dfff",
      "surface-variant":          "#e3dfff",
      "surface-tint":             "#6d3bd7",
      "on-surface":               "#181445",
      "on-surface-variant":       "#494454",
      "inverse-surface":          "#2d2a5b",
      "inverse-on-surface":       "#f3eeff",
      "inverse-primary":          "#d0bcff",
      "background":               "#fcf8ff",
      "on-background":            "#181445",
      "outline":                  "#7b7486",
      "outline-variant":          "#cbc3d7",
      "error":                    "#ba1a1a",
      "error-container":          "#ffdad6",
      "on-error":                 "#ffffff",
      "on-error-container":       "#93000a",
    },
    borderRadius: {
      "sm":      "0.25rem",
      "DEFAULT": "0.5rem",
      "lg":      "0.75rem",
      "xl":      "1rem",
      "2xl":     "1.5rem",
      "full":    "9999px",
    },
    spacing: {
      "xs":                "4px",
      "sm":                "12px",
      "base":              "8px",
      "md":                "24px",
      "gutter":            "16px",
      "lg":                "40px",
      "container-padding": "24px",
      "xl":                "64px",
    },
    fontFamily: {
      "display":  ["Plus Jakarta Sans"],
      "h1":       ["Plus Jakarta Sans"],
      "h2":       ["Plus Jakarta Sans"],
      "body-lg":  ["Plus Jakarta Sans"],
      "body-md":  ["Plus Jakarta Sans"],
      "label-md": ["Plus Jakarta Sans"],
      "caption":  ["Plus Jakarta Sans"],
    },
    fontSize: {
      "display":  ["48px", { lineHeight:"1.1", letterSpacing:"-0.02em", fontWeight:"700" }],
      "h1":       ["32px", { lineHeight:"1.2", letterSpacing:"-0.01em", fontWeight:"700" }],
      "h2":       ["24px", { lineHeight:"1.3", fontWeight:"600" }],
      "body-lg":  ["18px", { lineHeight:"1.6", fontWeight:"400" }],
      "body-md":  ["16px", { lineHeight:"1.6", fontWeight:"400" }],
      "label-md": ["14px", { lineHeight:"1.2", letterSpacing:"0.02em", fontWeight:"600" }],
      "caption":  ["12px", { lineHeight:"1.4", fontWeight:"500" }],
    },
  },
}
```

---

### 4.3 全局 CSS 工具类

写入 `app/globals.css`：

```css
/* ── 背景：四角放射光晕 mesh，固定不滚动 ── */
.mesh-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  background-color: #fcf8ff;
  background-image:
    radial-gradient(at 0%   0%,   rgba(132, 85, 239, 0.15) 0px, transparent 50%),
    radial-gradient(at 100% 0%,   rgba(253, 86, 167, 0.10) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(109, 59, 215, 0.15) 0px, transparent 50%),
    radial-gradient(at 0%   100%, rgba(255,182, 144, 0.10) 0px, transparent 50%);
}

/* ── 玻璃面板：强（卡片）── */
.glass-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 8px 32px rgba(109, 59, 215, 0.08);
}

/* ── 玻璃面板：中（消息气泡、弹窗）── */
.glass-panel {
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 8px 32px rgba(107, 56, 212, 0.05);
}

/* ── 玻璃面板：弱（侧边栏）── */
.glass-sidebar {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border-right: 1px solid rgba(255, 255, 255, 0.3);
}

/* ── 渐变主色（按钮、顶部装饰线）── */
.vibrant-gradient {
  background: linear-gradient(135deg, #6b38d4 0%, #8455ef 100%);
}

/* ── 输入框 ── */
.custom-input {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(107, 56, 212, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.custom-input:focus {
  border-color: #6b38d4;
  box-shadow: 0 0 15px rgba(107, 56, 212, 0.1);
  outline: none;
}

/* ── Agent 消息左侧色条 ── */
.ai-accent { border-left: 4px solid var(--agent-color); }
```

---

### 4.4 字体与图标引入

**`app/layout.tsx`：**
```typescript
import { Plus_Jakarta_Sans } from 'next/font/google'
const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300','400','500','600','700','800'],
})
```

**`app/layout.tsx` `<head>` 中额外引入图标库：**
```html
<link
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
  rel="stylesheet"
/>
```

图标使用方式：`<span className="material-symbols-outlined">send</span>`

---

### 4.5 组件规范

#### 顶部导航栏

```
sticky top-0 z-50 w-full
bg-white/30 backdrop-blur-3xl
border-b border-white/40 shadow-sm
px-8 py-4 flex items-center justify-between
```

- **左侧**：Logo（`text-2xl font-h1 text-primary uppercase tracking-tight`）+ Tab 导航（Arena / Agents / Archive，`font-label-md uppercase`）
- **右侧**：通知图标 + 头像按钮（`p-2 rounded-full hover:bg-white/40`）
- **激活 Tab**：`text-primary border-b-2 border-primary pb-1`

---

#### 侧边栏

```
w-72 h-screen sticky left-0 flex flex-col gap-6 p-6
glass-sidebar
```

- **品牌区**：图标（`w-10 h-10 rounded-xl bg-primary-container`）+ "Command Center"（`text-primary font-bold uppercase tracking-widest text-sm`）
- **导航项**：`px-4 py-3 rounded-xl flex items-center gap-3 font-label-md text-sm`
  - 默认：`text-on-surface-variant hover:bg-white/40 hover:translate-x-1 transition-all`
  - 激活：`bg-primary/10 text-primary font-bold`
- **「新建对话」按钮**：`bg-primary text-on-primary rounded-xl shadow-lg shadow-primary/20 py-3 px-4 font-bold font-label-md`
- **底部链接**：Support / Docs，`text-on-surface-variant text-xs`

---

#### Agent 消息气泡

```jsx
// 外层容器
<div className="flex flex-col gap-3 pl-6" style={{ borderLeft: `4px solid ${agent.color}` }}>

  {/* 头像 + 名称 */}
  <div className="flex items-center gap-3">
    <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
         style={{ background: agent.color, boxShadow: `0 4px 12px ${agent.color}4d` }}>
      <span className="material-symbols-outlined text-white text-sm">{agent.icon}</span>
    </div>
    <div>
      <span className="font-label-md font-bold" style={{ color: agent.color }}>{agent.name}</span>
      <span className="font-caption text-on-surface-variant opacity-60 ml-2">{agent.model}</span>
    </div>
  </div>

  {/* 搜索标记（有搜索时显示）*/}
  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full w-fit
                  bg-blue-100/50 border border-blue-200/50">
    <span className="material-symbols-outlined text-blue-500 text-sm animate-pulse">search</span>
    <span className="font-caption text-blue-600 font-semibold">正在搜索：{query}</span>
  </div>

  {/* 气泡 */}
  <div className="glass-panel p-6 rounded-2xl"
       style={{ background: `${agent.color}08`, borderColor: `${agent.color}20` }}>
    <p className="text-body-md leading-relaxed text-on-surface">{content}</p>
  </div>
</div>
```

---

#### 用户消息气泡

```
flex flex-col items-end gap-2

  glass-panel p-4 rounded-2xl rounded-tr-none max-w-[80%] bg-white/60
    → <p> 正文内容

  <span> font-caption text-on-surface-variant  → 时间戳
```

---

#### 辩论控制按钮

```jsx
<div className="flex gap-4 justify-center">
  {/* 继续辩论 */}
  <button className="px-6 py-2 bg-white/40 hover:bg-white/60
                     border border-white/60 rounded-full
                     flex items-center gap-2 transition-all shadow-sm">
    <span className="material-symbols-outlined text-sm text-primary">forum</span>
    <span className="font-label-md text-on-surface uppercase tracking-wider">继续辩论</span>
  </button>

  {/* 我来回复 */}
  <button className="px-6 py-2 bg-white/40 hover:bg-white/60
                     border border-white/60 rounded-full
                     flex items-center gap-2 transition-all shadow-sm">
    <span className="material-symbols-outlined text-sm text-primary">reply</span>
    <span className="font-label-md text-on-surface uppercase tracking-wider">我来回复</span>
  </button>
</div>
```

---

#### 底部输入栏

```jsx
<div className="relative">
  {/* 背景发光晕 */}
  <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full opacity-20" />

  {/* 输入框容器 */}
  <div className="relative glass-panel rounded-2xl p-2 flex items-center bg-white/50">
    <input
      className="flex-1 bg-transparent border-none focus:ring-0
                 text-on-surface placeholder-on-surface-variant/40 px-4 font-body-md"
      placeholder="直接输入，开启圆桌..."
    />
    {/* 发送按钮 */}
    <button className="bg-primary text-on-primary p-3 rounded-xl
                       shadow-lg shadow-primary/20 hover:scale-[0.98] transition-transform">
      <span className="material-symbols-outlined">send</span>
    </button>
  </div>
</div>
```

---

#### Agent 管理卡片

```
glass-card p-6 rounded-xl
group hover:border-primary/50 transition-all duration-500

  头像区：w-16 h-16 rounded-xl bg-primary/10 border border-primary/20
           group-hover:scale-110 transition-transform duration-500
           内含 Material Symbol（FILL:1，text-3xl）

  名称区：font-h2 text-on-surface
  模型标签：px-2 py-0.5 rounded-full bg-surface-container-high
             border border-outline-variant/30 text-[10px] font-bold uppercase tracking-tight

  启用开关：自定义 toggle（peer-checked:bg-secondary-container）
  编辑按钮：p-3 rounded-xl bg-white/60 hover:bg-primary-fixed
  删除按钮：p-3 rounded-xl bg-white/60 hover:bg-error-container/20 hover:text-error
```

---

#### API Key 卡片

```
glass-card p-6 rounded-2xl relative overflow-hidden group

  顶部装饰线（hover 显示）：
    absolute top-0 left-0 h-1 w-full vibrant-gradient
    opacity-0 group-hover:opacity-100 transition-opacity

  供应商图标：w-10 h-10 rounded-xl bg-primary/10 border border-primary/10
  状态 badge：
    Active   → bg-green-500/10 text-green-600 border border-green-200 rounded-lg
    Not Set  → bg-outline/10  text-outline   border border-outline/20 rounded-lg

  输入框：custom-input px-4 py-3 rounded-xl font-mono text-sm
  保存按钮：vibrant-gradient text-white font-bold py-2 rounded-xl（full width）

底部安全说明卡：
  glass-card p-8 rounded-2xl border-l-4 border-primary
  bg-gradient-to-r from-primary/5 to-transparent
```

---

### 4.6 Agent 头像颜色与图标对应

每个 Agent 配置颜色后，UI 中自动应用色调，建议预设如下组合：

| 颜色名 | 色值 | 推荐 Material Icon |
|--------|------|--------------------|
| 橙（芒格） | `#f59e0b` | `account_balance` |
| 绿（阿德勒） | `#10b981` | `psychology` |
| 蓝（卡帕西） | `#3b82f6` | `model_training` |
| 红（对立） | `#ef4444` | `gavel` |
| 紫（创意） | `#a855f7` | `auto_awesome` |
| 粉（共情） | `#ec4899` | `favorite` |
| 灰（中立） | `#6b7280` | `balance` |

---

### 4.7 动效规范

| 场景 | Tailwind 类 / CSS | 时长 |
|------|-------------------|------|
| 新消息出现 | `animate-fadeInUp`（自定义：opacity 0→1 + translateY 8px→0） | 200ms ease-out |
| 流式输出光标 | `animate-pulse` 竖线 `\|`，`text-primary` | 持续 |
| 按钮 hover | `hover:scale-[0.98]` 或 `hover:-translate-y-px` | 150ms |
| 侧边栏展开 | `transition-transform duration-250` slide-in | 250ms ease-in-out |
| 辩论按钮出现 | `animate-in fade-in zoom-in-95` | 300ms |
| Agent 卡片 hover | `hover:border-primary/50 hover:scale-[1.01] transition-all duration-500` | 500ms |
| 搜索进行中 | `animate-pulse` 在 search 图标上 | 持续 |
| 卡片顶部装饰线 | `opacity-0 group-hover:opacity-100 transition-opacity` | 200ms |

---

## 五、技术选型

| 层级 | 选型 | 理由 |
|------|------|------|
| 框架 | Next.js 14（App Router） | Vercel 原生支持，前后端一体，Edge Runtime 支持流式输出 |
| UI 组件 | shadcn/ui + Tailwind CSS（自定义主题） | 无运行时依赖，样式可控，支持完全自定义 token |
| 字体 | Plus Jakarta Sans（next/font/google） | Luminous Glassmorphism 设计系统指定字体 |
| 图标 | Material Symbols Outlined（Google Fonts CDN） | UI 参考文件中使用，风格统一 |
| 语言 | TypeScript | 类型安全，减少运行时错误 |
| 流式输出 | Vercel AI SDK（`ai` 包） | 统一封装多家 AI 流式接口，支持 Edge Runtime |
| 多 AI 供应商 | OpenAI SDK（兼容 DeepSeek/千问） | 三家均支持 OpenAI 兼容接口，一套代码接入 |
| 搜索 | Tavily API | 专为 AI Agent 设计，返回结构化内容，免费额度充足 |
| 数据存储 | localStorage | 个人使用，零成本，无需后端数据库 |
| 拖拽排序 | @dnd-kit/core | 轻量，支持触屏，适配移动端 |
| 部署 | Vercel | 与 Next.js 原生集成，免费额度够用 |

---

## 六、项目文件结构

```
roundtable/
├── app/
│   ├── layout.tsx                # 根布局：字体、图标、mesh-bg、PasswordGate
│   ├── page.tsx                  # Arena 页（对话主界面）
│   ├── agents/
│   │   └── page.tsx              # Agents 页（Agent 管理）
│   ├── archive/
│   │   └── page.tsx              # Archive 页（历史记录）
│   ├── api-keys/
│   │   └── page.tsx              # API Key 管理页
│   └── api/
│       ├── auth/route.ts         # 密码验证接口
│       ├── chat/route.ts         # AI 流式对话接口（Edge Runtime）
│       └── search/route.ts       # Tavily 搜索代理接口
│
├── components/
│   ├── layout/
│   │   ├── PasswordGate.tsx      # 密码验证遮罩（全局，写在 layout.tsx）
│   │   ├── Sidebar.tsx           # 左侧导航栏（w-72，glass-sidebar）
│   │   └── TopBar.tsx            # 顶部导航栏（Arena/Agents/Archive Tab）
│   ├── arena/
│   │   ├── ChatArea.tsx          # 消息区域容器
│   │   ├── MessageList.tsx       # 消息列表
│   │   ├── UserMessage.tsx       # 用户消息气泡
│   │   ├── AgentMessage.tsx      # Agent 消息气泡（含左侧色条）
│   │   ├── SearchIndicator.tsx   # 搜索中动画（pill 形）
│   │   ├── DebateControls.tsx    # 继续辩论/我来回复 按钮组
│   │   └── InputBar.tsx          # 底部输入框（含发光晕）
│   ├── agents/
│   │   ├── AgentList.tsx         # Agent 卡片列表（含拖拽排序）
│   │   └── AgentForm.tsx         # 新建/编辑 Agent 弹窗表单
│   └── api-keys/
│       └── ApiKeyForm.tsx        # API Key 三列卡片表单
│
├── lib/
│   ├── types.ts                  # 全局 TypeScript 类型定义
│   ├── storage.ts                # localStorage 读写封装
│   ├── providers.ts              # 供应商配置（baseURL、模型列表）
│   ├── defaultAgents.ts          # 预置 Agent 定义（芒格、阿德勒、卡帕西）
│   └── utils.ts                  # 工具函数（uuid、时间格式化等）
│
├── hooks/
│   ├── useConversation.ts        # 对话状态管理
│   ├── useAgents.ts              # Agent 配置管理
│   └── useApiKeys.ts             # API Key 管理
│
├── app/globals.css               # mesh-bg、glass-card/panel/sidebar、vibrant-gradient
├── .env.local.example            # 环境变量模板
├── tailwind.config.ts            # 完整自定义主题（见第四章 4.2）
├── tsconfig.json
└── package.json
```

---

## 七、数据结构

### 7.1 Agent 配置

```typescript
interface Agent {
  id: string;           // uuid
  name: string;         // 显示名称
  color: string;        // 头像颜色，hex值（对应 4.6 预设色板）
  icon: string;         // Material Symbol 图标名（对应 4.6 推荐图标）
  description: string;  // 一句话角色描述
  systemPrompt: string; // 系统提示词
  provider: 'deepseek' | 'qianwen' | 'openai';
  model: string;        // 模型名，如 "deepseek-chat"
  enabled: boolean;     // 是否参与当前对话
  order: number;        // 发言顺序（数字越小越先发言）
}
```

### 7.1.1 各供应商可选模型清单

Agent 编辑表单中，模型字段使用「下拉选择 + 自定义输入」模式。下拉提供以下推荐项：

| 供应商 | 推荐模型列表 |
|--------|--------------|
| DeepSeek | `deepseek-chat`、`deepseek-reasoner` |
| 千问 | `qwen-turbo`、`qwen-plus`、`qwen-max`、`qwen-long` |
| OpenAI | `gpt-4o`、`gpt-4o-mini`、`gpt-4-turbo` |

下拉底部固定一项「自定义...」，点击后变为文本输入框，允许用户填写未列出的模型名（用于供应商上新或用户使用不在推荐列表中的模型）。

### 7.2 消息结构

```typescript
interface Message {
  id: string;
  role: 'user' | 'agent';
  agentId?: string;         // role 为 agent 时存在
  agentName?: string;       // role 为 agent 时存在
  agentColor?: string;      // role 为 agent 时存在
  content: string;
  round: number;            // 第几轮（1 为初始轮，2+ 为辩论轮）
  roundType: 'initial' | 'debate';
  searchQuery?: string;     // 若触发搜索，记录搜索词
  createdAt: string;        // ISO 时间字符串
}
```

### 7.3 对话记录

```typescript
interface Conversation {
  id: string;
  title: string;            // 取用户第一条消息的前20字
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}
```

### 7.4 API Key 存储

```typescript
interface ApiKeys {
  deepseek: string;
  qianwen: string;
  openai: string;
  tavily: string;
}
```

### 7.5 localStorage Key 规范

| Key | 内容 |
|-----|------|
| `roundtable_agents` | Agent[] |
| `roundtable_conversations` | Conversation[] |
| `roundtable_api_keys` | ApiKeys（加密存储） |
| `roundtable_active_conversation` | string（当前对话 id） |

---

### 7.5 系统提示词架构与轮次设计

每个 Agent 的最终系统提示词由「框架模板」+「用户自定义提示词」拼接而成。框架模板告知 Agent 自己的身份、其他参与者、当前轮次类型、可用工具、@ 语法。

#### 7.5.1 框架模板（伪代码）

```text
你是「{agent.name}」，参与一场多人 AI 圆桌讨论。
你的角色定位：{agent.description}

【在场的其他参与者】
- {otherAgent1.name}：{otherAgent1.description}
- {otherAgent2.name}：{otherAgent2.description}
（按当前对话中启用的全部其他 Agent 列出）

【发言规则】
1. 当前轮次：{ROUND_INSTRUCTION}
2. 你可以在发言中通过 `@对方名字` 的格式直接回应某位参与者。
3. 必要时可以调用搜索工具获取实时信息（见下方工具说明）。
4. 始终用中文回复，语气符合你的角色定位。
5. 控制每次发言长度在 200 字以内，避免冗长。

【你的具体角色指令】
{agent.systemPrompt}
```

#### 7.5.2 ROUND_INSTRUCTION 的两种取值

| 轮次类型 | 注入文本 |
|----------|----------|
| `initial`（初始轮） | "这是话题的第一轮发言，请基于用户的提问，从你的角色视角给出独立观点。无需回应其他参与者（他们尚未发言或还未涉及此点）。" |
| `debate`（辩论轮） | "这是辩论轮，请仔细阅读前面所有参与者的发言，针对你认可或不认可的观点进行**反驳、补充或追问**，避免重复表态。如需直接对话某人，使用 `@名字`。" |

#### 7.5.3 上下文消息组装规则

发送给 AI 接口的 messages 数组结构：
```text
[
  { role: "system", content: 上述拼接后的完整框架模板 },
  { role: "user", content: 用户原始消息 1 },
  { role: "assistant", content: "[Agent A] 内容..." },
  { role: "assistant", content: "[Agent B] 内容..." },
  { role: "user", content: 用户消息 2 },
  ...
]
```
其他 Agent 的发言以 `assistant` 角色加入，并在 content 开头加 `[Agent名]` 前缀，让当前 Agent 知道这句话出自谁。

---

### 7.6 工具调用（搜索）实现

采用标准 **Function Calling** 协议。三家供应商均通过 OpenAI 兼容接口实现，工具定义统一。

#### 7.6.1 工具定义

```json
{
  "type": "function",
  "function": {
    "name": "web_search",
    "description": "当需要查询实时信息、新闻、数据或不确定的事实时，调用此工具进行网络搜索",
    "parameters": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "搜索关键词，简洁明确"
        }
      },
      "required": ["query"]
    }
  }
}
```

#### 7.6.2 调用流程

1. 后端 `/api/chat` 在调用 AI 时附带 tools 参数
2. AI 返回 `tool_calls` → 后端拦截，调用 `/api/search` 内部逻辑
3. 将搜索结果以 `role: tool` 消息追加到 messages
4. 再次调用 AI，得到融合搜索结果的最终回复
5. 流式回传给前端，并在前端气泡顶部展示「🔍 已搜索：{query}」

#### 7.6.3 兼容性

- DeepSeek：`function calling` 已支持
- 千问：通过 `dashscope-compatible` OpenAI 接口支持
- OpenAI：原生支持

若某模型不支持工具调用（如部分 chat 类模型），后端检测到后跳过工具注入，直接生成回复，并在响应头追加 `X-Search-Disabled: true`，前端在该气泡显示「⚠ 当前模型不支持搜索」。

---

### 7.7 默认数据初始化

首次打开应用时（检测 localStorage 中无 `roundtable_agents`），自动写入以下 3 个预置 Agent：

| 名称 | 颜色 | 图标 | 角色描述 | 默认供应商/模型 |
|------|------|------|----------|----------------|
| 查理·芒格 | `#f59e0b` | `account_balance` | 用多学科心智模型和逆向思维穿透问题本质 | DeepSeek / `deepseek-chat` |
| 阿尔弗雷德·阿德勒 | `#10b981` | `psychology` | 从行为目的和社群连接探索人的动机与成长路径 | DeepSeek / `deepseek-chat` |
| 安德烈·卡帕西 | `#3b82f6` | `model_training` | 用第一性原理和工程师思维从底层机制解构复杂问题 | DeepSeek / `deepseek-chat` |

每个预置 Agent 的系统提示词包含完整的人物思维框架和发言风格指导，详细内容见 `lib/defaultAgents.ts`。

**首次进入引导：** 主界面顶部显示一条非阻塞 banner：
> 「已为你预置 3 个示例 Agent，请前往 [设置] 填写 API Key 后开始对话 →」
点击 banner 跳转设置页；填写任一 Key 后 banner 自动消失。

---

## 八、API 路由设计

### POST /api/auth
**用途：** 验证访问密码

Request:
```json
{ "password": "用户输入的密码" }
```
Response:
```json
{ "ok": true }
// 或
{ "ok": false, "error": "密码错误" }
```
**实现：** 对比 `process.env.ACCESS_PASSWORD`，匹配则返回 ok。

---

### POST /api/chat
**用途：** 向指定 Agent 发送消息，返回流式回复

**Runtime：** Edge（支持流式、无超时限制）

Request:
```json
{
  "messages": [],        // 完整上下文消息数组（OpenAI 格式）
  "provider": "deepseek",
  "model": "deepseek-chat",
  "apiKey": "sk-xxx",   // 从客户端 localStorage 传入
  "enableSearch": true   // 是否允许此次调用触发搜索
}
```
Response：流式文本（SSE / ReadableStream）

---

### POST /api/search
**用途：** 代理 Tavily 搜索请求（避免前端直接暴露搜索 Key）

Request:
```json
{
  "query": "搜索词",
  "apiKey": "tvly-xxx"
}
```
Response:
```json
{
  "results": [
    { "title": "...", "url": "...", "content": "..." }
  ]
}
```

---

## 九、兜底策略

### 9.1 API Key 未填写

- 发起对话前检测：若当前 Agent 使用的供应商 Key 为空，该 Agent 气泡显示：
  「⚠ 未配置 [供应商] API Key，请前往设置填写」
- 其他 Agent 正常继续发言
- 不阻断整个对话流程

### 9.2 AI 接口调用失败

- 网络错误 / 超时：气泡显示「请求失败，请检查网络」，右侧附「重试」按钮
- 401 / 403（Key 无效）：气泡显示「API Key 无效，请检查设置」
- 429（限流）：气泡显示「请求过于频繁，请稍后重试」
- 重试：点击后仅重新请求该 Agent，不影响已完成的发言

### 9.3 搜索失败

- Tavily 请求失败时：Agent 继续正常生成回复（不含搜索结果）
- 在气泡顶部显示「🔍 搜索失败，已使用模型知识回答」

### 9.4 流式输出中断

- 检测到流中断（网络断开）：在已输出内容末尾追加「[输出中断，请重试]」
- 提供单独重试按钮

### 9.5 localStorage 容量不足

- 存储前检查剩余容量（`navigator.storage.estimate()`）
- 接近上限（< 500KB）时：底部提示「本地存储空间不足，建议删除旧对话」
- 存储失败时：弹出 toast 提示，不静默丢失数据

### 9.6 密码验证失败

- 连续错误 5 次：锁定 60 秒，显示倒计时
- 页面刷新可重置锁定（本地行为，无后端存储）

### 9.7 无 Agent 启用

- 发送按钮禁用，输入框下方显示「请先在设置中启用至少一个 Agent」

---

## 十、部署说明

### 10.1 环境变量（Vercel 后台配置）

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `ACCESS_PASSWORD` | 访问密码 | `mypassword123` |

> 注意：AI 和搜索的 API Key 由用户在前端填写，存储在 localStorage，**不需要**配置为环境变量。

### 10.2 部署步骤

1. 将代码推送至 GitHub 仓库
2. 在 Vercel 导入该仓库
3. 在 Vercel 项目设置 → Environment Variables 中添加 `ACCESS_PASSWORD`
4. 点击 Deploy，完成

### 10.3 本地开发

```bash
# 安装依赖
npm install

# 创建本地环境变量文件
cp .env.local.example .env.local
# 编辑 .env.local，填入 ACCESS_PASSWORD=xxx

# 启动开发服务器
npm run dev
```

---

## 十一、不在本次范围内

- 多用户 / 账号体系
- 对话导出（PDF / Markdown）
- 移动端原生 App
- 语音输入
- Agent 之间的私信（所有发言均对所有人可见）
- 暗色模式
