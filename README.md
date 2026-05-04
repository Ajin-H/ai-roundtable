# AI圆桌

多个 AI Agent 围绕你的话题展开讨论与辩论，帮助你从不同角度反思问题。

---

## 你需要准备什么

在开始前，准备好以下内容（至少需要一个 AI 供应商的 Key）：

| 内容 | 获取地址 | 必须？ |
|------|----------|--------|
| DeepSeek API Key | platform.deepseek.com | 三选一 |
| 千问 API Key | dashscope.aliyuncs.com | 三选一 |
| OpenAI API Key | platform.openai.com | 三选一 |
| Tavily API Key | app.tavily.com | 可选（搜索功能） |
| 一个 GitHub 账号 | github.com | 必须（用于部署） |
| 一个 Vercel 账号 | vercel.com | 必须（用于部署） |

---

## 一键部署到 Vercel

### 第一步：克隆仓库

```bash
git clone https://github.com/Ajin-H/ai-roundtable.git
```

### 第二步：在 Vercel 导入项目

1. 打开 [vercel.com](https://vercel.com)，登录后点击 **Add New → Project**
2. 选择你导入的仓库，点击 **Import**
3. 在 **Environment Variables** 中添加：

   | 变量名 | 值 |
   |--------|----|
   | `ACCESS_PASSWORD` | 你想设置的访问密码（随意填，记住就行） |

4. 点击 **Deploy**，等待 1~2 分钟

### 第三步：填写 API Key

部署完成后，打开 Vercel 给你的网址，输入访问密码进入。

点击侧边栏 **API Keys**，填写你准备好的 Key，点击保存。

**完成！** 现在可以开始使用了。

---

## 本地运行（开发用）

```bash
# 1. 克隆仓库
git clone https://github.com/Ajin-H/ai-roundtable.git
cd roundtable

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.local.example .env.local
# 用任意文本编辑器打开 .env.local，填入：
# ACCESS_PASSWORD=你的密码

# 4. 启动
npm run dev

# 5. 打开浏览器访问
# http://localhost:3000
```

---

## 使用说明

### 开始一次圆桌讨论

1. 点击侧边栏 **+ 新建对话**
2. 在底部输入框输入你的话题或问题
3. 点击发送，等待所有 Agent 依次发言
4. 发言结束后，选择：
   - **继续辩论**：让 Agent 们互相反驳
   - **我来回复**：你接着说

### 管理 Agent

点击顶部导航 **Agents** 进入管理页：
- 点击 **+ 新建** 创建自己的 Agent
- 拖拽卡片调整 Agent 的发言顺序
- 点击开关可临时禁用某个 Agent

### 查看历史记录

点击顶部导航 **Archive** 可查看所有历史对话，点击任意一条可重新打开。

---

## 常见问题

**Q：API Key 安全吗？**
Key 只存储在你的浏览器本地（localStorage），不会上传到服务器。

**Q：换设备后数据还在吗？**
历史记录和 Agent 配置存在浏览器本地，换设备或清除浏览器数据后会丢失。

**Q：Agent 不回复怎么办？**
检查对应供应商的 API Key 是否填写正确。点击 Agent 气泡上的「重试」按钮可单独重试。

**Q：忘记访问密码怎么办？**
登录 Vercel，进入项目设置 → Environment Variables，查看或修改 `ACCESS_PASSWORD`。

---

## 版本

当前版本：**V1.0**　　[查看更新记录](docs/CHANGELOG.md)
