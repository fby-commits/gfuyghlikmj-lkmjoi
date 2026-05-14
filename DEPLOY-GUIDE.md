# Vibe Showcase - Expo 版本地部署指南

## 快速开始

### 1. 下载项目

下载 `vibe-expo.tar.gz`，解压到本地：

```bash
tar xzf vibe-expo.tar.gz
cd vibe-expo
```

### 2. 安装依赖

```bash
npm install
```

### 3. 本地开发（可选，验证页面）

```bash
npx expo start
```

在手机上安装 Expo Go App，扫码即可预览。

### 4. EAS Cloud Build（出 APK）

确保已登录 Expo 账号（fby / 3287223255@qq.com）：

```bash
npx eas-cli login
```

提交云端构建：

```bash
npx eas-cli build --platform android --profile preview
```

构建完成后，EAS 会给你一个 APK 下载链接。

### 5. 后端部署（Zeabur）

后端 API 需要单独部署。把 `vibe-showcase`（Next.js 版）推到 GitHub，在 Zeabur dashboard 导入仓库。

在 Zeabur 中：
1. 创建项目
2. 添加 PostgreSQL 服务（自动生成 DATABASE_URL）
3. 导入 GitHub 仓库（vibe-showcase）
4. 设置环境变量：
   - `DATABASE_URL` — Zeabur PostgreSQL 自动注入
   - `NEXTAUTH_SECRET` — 随机字符串（`openssl rand -base64 32`）
   - `NEXTAUTH_URL` — Zeabur 分配的域名
5. 部署成功后，拿到线上 URL

### 6. 连接 Expo App 和后端

修改 `vibe-expo/lib/api.ts` 里的 `API_BASE_URL`，改为 Zeabur 部署后的实际域名：

```typescript
const API_BASE_URL = 'https://your-zeabur-domain.zeabur.app';
```

然后重新 `eas build` 出 APK。

---

## 项目结构

```
vibe-expo/
├── app/                    # Expo Router 页面
│   ├── (tabs)/             # 主 Tab 导航
│   │   ├── _layout.tsx     # Tab 布局（发现/收藏/我的）
│   │   ├── index.tsx       # 发现页（首页）
│   │   ├── favorites.tsx   # 收藏页
│   │   └── profile.tsx     # 个人中心
│   ├── project/            # 作品详情
│   │   └── [id].tsx        # 作品详情页
│   ├── create.tsx          # 创建作品页
│   ├── login.tsx           # 登录页
│   └── _layout.tsx         # Root layout
├── components/             # UI 组件
│   ├── ProjectCard.tsx     # 作品卡片
│   ├── ExperienceMock.tsx  # 体验模拟器
│   ├── FeedbackWall.tsx    # 反馈墙
│   ├── TagBar.tsx          # 标签栏
│   └── AuthForm.tsx        # 登录表单
├── lib/
│   ├── api.ts              # API 调用层
│   ├── theme.ts            # 设计系统/颜色
│   └── auth.ts             # 认证状态管理
├── eas.json                # EAS Build 配置
└── app.json                # Expo 配置
```

## API Base URL 配置

当前 `lib/api.ts` 里的 `API_BASE_URL` 是占位符：

```typescript
const API_BASE_URL = 'https://vibe-showcase-mu.vercel.app';
```

部署到 Zeabur 后，替换为实际域名。

## 四种体验模式

1. **截图热区** — 展示截图，用户点击热区查看功能说明
2. **Web 链接** — WebView 嵌入或跳转到在线版本
3. **录屏抽帧** — 模拟录屏体验，自动播放关键帧
4. **内测链接** — 提供内测/TestFlight 下载链接