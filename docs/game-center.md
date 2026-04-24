# Game Center 游戏中心技术文档

## 目录

- [架构概览](#架构概览)
- [运行逻辑](#运行逻辑)
- [游戏接入方式](#游戏接入方式)
- [当前已接入游戏](#当前已接入游戏)
- [运维指南](#运维指南)

---

## 架构概览

游戏中心采用**平台 + 游戏分离**的架构，所有游戏通过 iframe 嵌入平台页面，通过 `postMessage` 协议与平台通信。

```
┌─────────────────────────────────────────────────────┐
│ Quest 平台前端                                        │
│                                                     │
│  ┌──────────────┐     ┌──────────────────────────┐  │
│  │ GamesHub     │────▶│ GamePlayer               │  │
│  │ 游戏大厅     │     │ 游戏容器                   │  │
│  │              │     │  ┌────────────────────┐   │  │
│  │ 数据来源:    │     │  │ iframe             │   │  │
│  │ game-registry│     │  │ (加载游戏 HTML)     │   │  │
│  └──────────────┘     │  └────────┬───────────┘   │  │
│                       │           │ postMessage    │  │
│                       │  ┌────────▼───────────┐   │  │
│                       │  │ game-bridge.ts     │   │  │
│                       │  │ (平台侧监听)       │   │  │
│                       │  └────────────────────┘   │  │
│                       └──────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### 核心文件

| 文件 | 位置 | 职责 |
|------|------|------|
| `game-registry.ts` | `src/data/` | 游戏元数据注册表，所有游戏的唯一数据源 |
| `GamePlayer.tsx` | `src/pages/` | 游戏容器页面，iframe 加载 + 浮层 UI |
| `GamesHub.tsx` | `src/pages/` | 游戏大厅列表页 |
| `game-bridge.ts` | `src/lib/` | 平台侧 postMessage 监听，写入 localStorage |
| `gamecenter-config.js` | `public/game-center/platform/` | 游戏侧注入脚本，提供 `GameCenterAPI` |
| `gamecenter-bridge.js` | `public/game-center/platform/` | 游戏侧辅助脚本，本地 metrics 持久化 |
| `game-sdk.js` | `public/sdk/` | 外部独立部署游戏使用的轻量 SDK |

---

## 运行逻辑

### 1. 游戏加载流程

```
用户点击游戏卡片
  │
  ▼
GamePlayer.tsx 加载
  │
  ├── 从 gameRegistry 查找游戏元数据
  ├── 根据 type 决定 iframe src:
  │     type='static'   → staticPath (本地路径)
  │     type='external'  → externalUrl (远程 URL)
  │
  ├── 渲染 iframe 加载游戏
  ├── 启动 listenGameBridge() 监听 postMessage
  │
  ▼
游戏 HTML 加载
  │
  ├── gamecenter-config.js 执行
  │     → 创建 window.GameCenterAPI
  │     → 自动检测 gameId
  │     → 发送 GC_READY 到父窗口
  │
  ├── gamecenter-bridge.js 执行
  │     → 拦截 API 调用，写入 localStorage
  │     → 监听平台下发的 PLATFORM_INIT / PAUSE / RESUME
  │
  ▼
游戏运行，通过 GameCenterAPI 上报数据
```

### 2. 数据通信协议

游戏 → 平台（postMessage 上行）：

| 消息类型 | 触发时机 | payload |
|----------|----------|---------|
| `GC_READY` | 游戏加载完成 | `{ gameId }` |
| `GC_SCORE` | 分数变化 | `{ score, source }` |
| `GC_POINTS` | 积分/金币变化 | `{ points, source }` |
| `GC_SESSION_START` | 游戏开始 | `{ source }` |
| `GC_SESSION_END` | 游戏结束 | `{ result, score, durationMs, source }` |

平台 → 游戏（postMessage 下行）：

| 消息类型 | 触发时机 | payload |
|----------|----------|---------|
| `PLATFORM_INIT` | 收到 GC_READY 后 | `{ gameId, locale, userId?, token? }` |
| `PAUSE` | 平台分享面板弹出 | `{}` |
| `RESUME` | 平台分享面板关闭 | `{}` |

### 3. 数据存储

当前数据存储在 **localStorage**，key 格式为 `gc.metrics.{gameId}`：

```json
{
  "bestPoints": 150,
  "currentPoints": 80,
  "sessions": [
    {
      "startAt": 1740600000000,
      "endAt": 1740600180000,
      "durationMs": 180000,
      "score": 80
    }
  ]
}
```

> **后续规划**：接入后端 API（`/api/games/:id/score`），实现跨设备同步和平台积分打通。

---

## 游戏接入方式

### 方式一：静态游戏（static）

适用于纯前端 HTML5 小游戏，不需要独立后端。

**步骤：**

1. 将游戏文件放入 `public/game-center/open-source-games/{gameId}/` 目录
2. 在游戏的 `index.html` 末尾添加桥接脚本：
   ```html
   <script src="../../platform/gamecenter-config.js?v=23"></script>
   <script src="../../platform/gamecenter-bridge.js?v=23"></script>
   ```
3. （可选）添加游戏专属的数据同步脚本，调用 `GameCenterAPI` 上报分数：
   ```html
   <script>
   (function(){
     setInterval(function(){
       if (!window.GameCenterAPI) return;
       // 从游戏的 localStorage / 全局变量中读取分数
       var score = /* ... */;
       GameCenterAPI.recordScore(score, {source: 'mygame.sync'});
     }, 500);
   })();
   </script>
   ```
4. 在 `src/data/game-registry.ts` 中添加注册信息：
   ```typescript
   {
     id: 'mygame',
     type: 'static',
     name: 'My Game',
     tag: 'action',
     staticPath: '/game-center/open-source-games/mygame/index.html',
   },
   ```

### 方式二：外部独立部署游戏（external）

适用于有独立前后端的游戏（如 Crossy Road、Kiomet、mk48）。

**步骤：**

1. 在游戏项目中引入 SDK：
   ```html
   <script src="https://your-platform.com/sdk/game-sdk.js"></script>
   ```
2. 使用 SDK API：
   ```javascript
   // 接收平台配置
   QuestSDK.onInit(function(config) {
     console.log('Platform config:', config);
     // config = { userId, token, gameId, locale }
   });

   // 上报分数
   QuestSDK.reportScore(100);

   // 上报积分
   QuestSDK.reportPoints(50);

   // 结束会话
   QuestSDK.endSession({ score: 100, result: 'success' });
   ```
3. 游戏服务器需配置：
   - **X-Frame-Options**: 允许被平台域名 iframe 嵌入
   - **CSP**: `frame-ancestors 'self' https://your-platform.com`
4. 在 `game-registry.ts` 中注册：
   ```typescript
   {
     id: 'crossy-road',
     type: 'external',
     name: 'Crossy Road',
     tag: 'arcade',
     externalUrl: 'https://crossy-road.yourdomain.com',
   },
   ```

### GameCenterAPI 完整接口

游戏侧通过 `window.GameCenterAPI` 调用（静态游戏自动注入，外部游戏通过 `QuestSDK` 等效封装）：

```javascript
// 记录分数（取最高分）
GameCenterAPI.recordScore(score, { source: 'mygame.level_complete' });

// 记录积分/金币（取最新值）
GameCenterAPI.recordPoints(points, { source: 'mygame.gold' });

// 开始会话
GameCenterAPI.startSession({ source: 'mygame.start' });

// 结束会话
GameCenterAPI.endSession({
  result: 'success',  // 'success' | 'fail' | null
  score: 100,
  source: 'mygame.end'
});

// 获取/设置 gameId
GameCenterAPI.getGameId();
GameCenterAPI.setGameId('custom-id');
```

---

## 当前已接入游戏

### 静态游戏（12 个）

| 游戏 ID | 名称 | 分类 | 数据同步方式 | 备注 |
|---------|------|------|-------------|------|
| `darkninja` | Dark Ninja | action | 无自定义同步 | Construct 2 引擎 |
| `freedomroad` | Freedom Road | arcade | 无自定义同步 | Okijin 框架 |
| `isagame` | Isa Game | puzzle | 无自定义同步 | Okijin 框架 |
| `jellydoods` | Jelly Doods | puzzle | 轮询 localStorage `OkijinGame_gyetnp` | 同步关卡进度、金币 |
| `nugget_seeker` | Nugget Seeker | adventure | 无自定义同步 | — |
| `pebbleboy` | Pebble Boy | puzzle | Hook `onGameSessionEnded` + 轮询 localStorage | 同步关卡分数 |
| `pieattack` | Pie Attack | action | 无自定义同步 | — |
| `ropeninja` | Rope Ninja | action | Hook `OkijinGame.initialize` + 轮询 | 同步金币、最佳分数 |
| `skylands` | Skylands | arcade | 轮询 runtime 变量 + localStorage | 同步实时分、最佳分、金币 |
| `stickygoo` | Sticky Goo | arcade | Hook `OkijinGame.initialize` + 轮询 | 同步金币、最佳分数 |
| `xtypesky` | X-Type Sky | action | 无自定义同步 | Impact.js 引擎 |
| `zapaliens` | Zap Aliens | action | 无自定义同步 | CreateJS 引擎 |

### 内嵌 React 游戏（1 个）

| 游戏 ID | 名称 | 接入方式 |
|---------|------|---------|
| `memory-matrix` | Memory Matrix | React 组件直接嵌入 quest 页面（`GameBlock.tsx`），不走 iframe |

### 外部独立部署游戏（待接入）

| 游戏 | 仓库 | 状态 |
|------|------|------|
| Crossy Road | [Expo-Crossy-Road](https://github.com/EvanBacon/Expo-Crossy-Road) | 待部署 |
| Kiomet | [kiomet](https://github.com/SoftbearStudios/kiomet) | 待部署 |
| mk48 | [mk48](https://github.com/SoftbearStudios/mk48) | 待部署 |

---

## 运维指南

### 添加新的静态游戏

```bash
# 1. 将游戏文件复制到指定目录
cp -r /path/to/game public/game-center/open-source-games/new-game/

# 2. 编辑游戏的 index.html，添加桥接脚本（在 </body> 前）
# <script src="../../platform/gamecenter-config.js?v=23"></script>
# <script src="../../platform/gamecenter-bridge.js?v=23"></script>

# 3. 编辑 src/data/game-registry.ts 添加注册信息

# 4. 验证
npm run dev
# 浏览器打开 /games 确认新游戏出现
```

### 添加新的外部游戏

```bash
# 1. 外部游戏项目中引入 SDK
# <script src="https://your-platform.com/sdk/game-sdk.js"></script>

# 2. 外部游戏服务器配置 CSP 允许被 iframe 嵌入

# 3. 编辑 src/data/game-registry.ts 添加 type='external' 注册信息

# 4. 部署并验证
```

### 更新桥接脚本版本

当修改了 `gamecenter-config.js` 或 `gamecenter-bridge.js` 时：

1. 更新文件内容
2. 递增游戏 HTML 中的 `?v=XX` 版本号以绕过浏览器缓存：
   ```bash
   # 批量更新版本号（示例：v=23 → v=24）
   find public/game-center/open-source-games -name "index.html" \
     -exec sed -i '' 's/gamecenter-config.js?v=23/gamecenter-config.js?v=24/g' {} \; \
     -exec sed -i '' 's/gamecenter-bridge.js?v=23/gamecenter-bridge.js?v=24/g' {} \;
   ```

### 调试游戏通信

1. 打开平台游戏页面，按 **F12** 打开 DevTools
2. 在 Console 中输入以下代码监听所有游戏消息：
   ```javascript
   window.addEventListener('message', (e) => {
     if (e.data && e.data.__questGameBridge) {
       console.log('[GameBridge]', e.data.type, e.data.payload);
     }
   });
   ```
3. 游进入 iframe 的 Console（在 DevTools 顶部选择 iframe context），检查 `GameCenterAPI` 是否存在：
   ```javascript
   console.log(window.GameCenterAPI);
   console.log(GameCenterAPI.getGameId());
   ```

### 查看游戏数据

```javascript
// 在平台页面 Console 中执行
// 查看某个游戏的 metrics
JSON.parse(localStorage.getItem('gc.metrics.darkninja'));

// 查看所有游戏的 metrics
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  if (key.startsWith('gc.metrics.')) {
    console.log(key, JSON.parse(localStorage.getItem(key)));
  }
}
```

### 目录结构

```
public/
├── game-center/
│   ├── platform/                      ← 桥接脚本
│   │   ├── gamecenter-config.js       ← GameCenterAPI 定义
│   │   └── gamecenter-bridge.js       ← localStorage 持久化
│   └── open-source-games/             ← 静态游戏
│       ├── darkninja/
│       ├── freedomroad/
│       ├── ...
│       └── zapaliens/
├── sdk/
│   └── game-sdk.js                    ← 外部游戏 SDK
│
src/
├── data/
│   └── game-registry.ts               ← 游戏注册表
├── lib/
│   └── game-bridge.ts                 ← 平台侧 postMessage 监听
├── pages/
│   ├── GamesHub.tsx                   ← 游戏大厅
│   └── GamePlayer.tsx                 ← 游戏容器
└── components/
    └── project-engine/blocks/
        └── GameBlock.tsx              ← quest 内嵌游戏（memory-matrix）
```
