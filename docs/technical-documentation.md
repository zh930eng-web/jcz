# 金蝉子前端项目技术文档

## 1. 项目概览

本项目是一个基于 Vue 3 + Vite 的前端单页应用，用于聋人唇读学习。主要业务分为两块：

- 用户认证与资料维护：登录、注册、补充个人信息、查看协议、用户中心。
- 学习流程：音素、单字、词语、句子的学习内容展示，配套摄像头录制、视频上传、闯关检测、学习时长统计，以及句子模块的 AI 评分/AI 生图。

当前前端直接请求线上后端：

- 后端 API 基础地址：`https://backend.jczlipread.cn/api`
- 配置位置：`src/constants/request.js`

这意味着：

- 本地开发默认会连线上环境。
- 如果要切换测试环境/本地后端，优先改 `src/constants/request.js`，或重构为 `.env` 配置。

---

## 2. 接手修改前建议具备的知识

### 2.1 必备前端基础

- Vue 3 Composition API
  - 项目几乎全部使用 `<script setup>`、`ref`、`computed`、`watchEffect`、`onMounted`。
- Vue Router 4
  - 页面切换不依赖复杂状态机，而是大量依赖路由名和 `route.query.name`。
- Pinia
  - 主要用于存储用户登录信息和 token，并持久化到本地。
- Axios
  - 所有接口都经过统一封装，成功响应会被拦截成 `response.data.data`。
- Element Plus
  - 表单、标签页、菜单、弹窗、消息提示等 UI 均来自 Element Plus。
- SCSS
  - 全局样式和主题变量使用 `scss`，并在 Vite 中做了全局注入。

### 2.2 修改学习模块前应额外了解

- 浏览器媒体采集 API
  - `navigator.mediaDevices.getUserMedia`
  - `MediaRecorder`
- 文件上传
  - 学习页把录制结果封装成 `FormData` 上传给后端。
- 视频/音频资源路径拼接
  - 前端默认把素材当作 OSS 资源，通过 UUID 拼接成 `.mp4`、`.mp3`、`.jpg` 访问。
- ECharts
  - 用户中心的学习统计图用 ECharts 渲染。

### 2.3 对接后端时必须知道的约定

- 成功响应会被 `src/apis/request.js` 统一提取为 `response.data.data`。
- 这意味着页面里正常拿到的 `res` 通常已经不是完整响应体，而是后端返回的 `data` 字段。
- 如果后端某个接口返回格式与这个约定不一致，需要优先改拦截器或单独处理该接口。

---

## 3. 技术栈与依赖

### 3.1 核心技术栈

- `vue@3`
- `vue-router@4`
- `pinia`
- `pinia-plugin-persistedstate`
- `vite@5`
- `element-plus`
- `axios`
- `echarts`
- `video.js`
- `@videojs-player/vue`
- `sass`

### 3.2 工程能力

- ESLint
- Prettier
- Vite 别名 `@ -> src`
- `unplugin-auto-import` + `unplugin-vue-components`
  - 自动按需引入 Element Plus 能力

### 3.3 建议环境版本

仓库没有显式声明 `engines`，但基于 Vite 5 版本，建议使用：

- Node.js `18+`
- pnpm `8+`

这是经验性建议，不是仓库硬约束。

---

## 4. 本地运行、构建与部署

### 4.1 安装依赖

在项目根目录执行：

```bash
pnpm install
```

### 4.2 启动开发环境

```bash
pnpm dev
```

或：

```bash
pnpm start
```

说明：

- `start` 实际只是 `pnpm dev` 的别名。
- 默认会启动 Vite 开发服务器。

### 4.3 生产构建

```bash
pnpm build
```

### 4.4 本地预览构建产物

```bash
pnpm preview
```

### 4.5 代码格式化

```bash
pnpm lint
pnpm format
```

## 5. 目录结构

### 5.1 顶层结构

```text
.
├─ public/                静态资源
├─ src/                   业务源码
├─ temp/                  设计稿、草图、临时资料，不参与运行
├─ index.html             Vite 入口 HTML
├─ package.json
├─ vite.config.js
└─ vercel.json
```

### 5.2 `src` 目录职责

```text
src/
├─ apis/                  接口封装
│  ├─ learn/              学习模块接口
│  └─ user/               用户模块接口
├─ assets/                静态资源、字体
├─ components/            可复用组件
│  ├─ auth/               认证页组件
│  ├─ global/             通用组件
│  ├─ home/               主站组件
│  └─ icons/              SVG 图标组件
├─ composables/           组合式逻辑
├─ constants/             常量、校验规则、服务端地址
├─ router/                路由配置与守卫
├─ stores/                Pinia 状态
├─ styles/                全局 SCSS
├─ utils/                 工具函数、路径映射
├─ views/                 页面级视图
│  ├─ auth/               登录注册等页面
│  └─ home/               学习页、用户中心
├─ App.vue
└─ main.js
```

### 5.3 推荐阅读顺序

如果是第一次接手，建议按下面顺序读代码：

1. `src/main.js`
2. `src/router/index.js`
3. `src/router/RouteGuard.js`
4. `src/apis/request.js`
5. `src/constants/request.js`
6. `src/views/home/learn/*.vue`
7. `src/components/home/SideBar.vue`
8. `src/views/home/user/DataView.vue`

---

## 6. 启动链路与运行机制

### 6.1 应用入口

`src/main.js` 负责：

- 加载全局样式和 Element Plus 样式
- 创建 Vue 应用
- 注册 Pinia 与持久化插件
- 注册 `simple-vue-camera` 组件
- 挂载路由

### 6.2 路由结构

路由分成两大区域：

- `/auth`
  - 落地页、登录、注册、找回密码、资料补充、协议/隐私页
- `/home`
  - 学习页
  - 用户中心

主要路由如下：

| 路径 | 路由名 | 说明 |
| --- | --- | --- |
| `/auth` | `landing` | 落地页 |
| `/auth/form/login` | `login` | 登录 |
| `/auth/form/register` | `register` | 注册 |
| `/auth/form/retrieve` | `retrieve` | 找回密码 |
| `/auth/form/detail` | `detail` | 注册后完善资料 |
| `/home/learn/phoneme` | `phoneme` | 音素学习 |
| `/home/learn/character` | `character` | 单字学习 |
| `/home/learn/word` | `word` | 词语学习 |
| `/home/learn/sentence` | `sentence` | 句子学习 |
| `/home/user/data` | `userData` | 学习数据 |
| `/home/user/info/profile` | `userProfile` | 个人资料 |
| `/home/user/info/password` | `userPassword` | 修改密码 |
| `/home/user/info/phone` | `userPhone` | 改绑手机 |

### 6.3 路由守卫

`src/router/RouteGuard.js` 的规则非常简单：

- 未登录访问 `/home`：跳回落地页
- 已登录访问 `/auth`：直接跳到学习页

登录判断依据：

- `Pinia` 中是否存在 `user.token`

### 6.4 登录态存储

`src/stores/useUserInfoStore.js`

- Store 名称：`userInfo`
- 数据结构：`user`
- 动作：
  - `setUser(userInfo)`
  - `clearUser()`
- 已启用持久化：刷新页面后 token 不丢

---

## 7. 页面与核心数据流

### 7.1 认证模块

对应目录：`src/views/auth`

页面流程：

1. 用户在登录页或注册页提交表单
2. 调用 `src/apis/user/*`
3. 登录/注册成功后将用户信息写入 Pinia
4. 跳转到学习页或资料补充页

当前实现特点：

- 登录支持手机号或昵称作为 `account`
- 注册成功后先进入资料补充页
- 协议/隐私页通过路由 query 控制展示内容

### 7.2 学习模块

对应目录：`src/views/home/learn`

学习模块由四个页面组成：

- `PhonemeView.vue`
- `CharacterView.vue`
- `WordView.vue`
- `SentenceView.vue`

这四个页面结构高度相似，核心模式如下：

1. 左侧 `SideBar` 通过 `/learn/sidebar` 获取学习列表
2. 点击某一项后，把内容名写到 `route.query.name`
3. 页面监听 `route.query.name`
4. 如果 `name` 是普通文本，调用 `/learn` 获取学习内容
5. 如果 `name` 是数字，表示检查点，调用 `/learn/checkpoint` 获取题目
6. 学习中每 2 秒调用一次 `/learn/time` 记录时长
7. 用户录制视频后调用 `/learn/video` 进行比对
8. 学完一项后调用 `/learn` 的 POST 获取下一项

### 7.3 侧边栏解锁机制

`src/components/home/SideBar.vue`

核心逻辑：

- 已学过的项目始终可点击
- 未学项目中只解锁第一个
- 如果 URL 指向未解锁项，会自动重定向到首个可学项
- 检查点标签命名规则为 `检测一/检测二/...`

注意：

- 句子模块的侧边栏更宽，支持两行显示
- `sentence` 默认不在头部菜单里指定 query，依赖侧边栏首项自动跳转

### 7.4 头部导航

`src/components/home/HomeHeader.vue`

负责：

- 切换四个学习大类
- 根据当前学习列表计算学习进度
- 退出登录
- 进入用户中心

跳转时的默认项目前缀：

- 音素：`a`
- 单字：`上`
- 词语：`报道`
- 句子：无固定默认值，依赖侧边栏逻辑

### 7.5 闯关检测

`src/views/home/learn/TestView/TestView.vue`

流程：

1. 从 `/learn/checkpoint` 获取题目数组
2. 用户答题后前端自行计算对错数
3. 当答题结束时，调用 `/learn` 的 POST，参数 `is_checkpoint: true`
4. 后端返回下一学习项
5. 页面根据正确率显示三种结果：
   - 全对
   - 通过（>= 60%）
   - 未通过

### 7.6 用户中心

对应目录：`src/views/home/user`

主要页面：

- `DataView.vue`
  - 拉取学习时长与学习进度，渲染图表
- `ProfileView.vue`
  - 修改个人资料
- `PasswordView.vue`
  - 修改密码
- `PhoneView.vue`
  - 改绑手机

---

## 8. 媒体资源与浏览器能力

### 8.1 素材 URL 规则

`src/utils/path.js` 中约定：

- 图片：`${SERVER_URL}/oss/${uuid}.jpg`
- 视频：`${SERVER_URL}/oss/${uuid}.mp4`
- 音频：`${SERVER_URL}/oss/${uuid}.mp3`

这意味着后端需要保证：

- 资源通过 `/api/oss/{uuid}.{ext}` 可访问
- 业务接口返回的是不带扩展名的资源 UUID

### 8.2 摄像头使用方式

学习页直接使用浏览器 API：

```js
navigator.mediaDevices.getUserMedia({
  video: { width: 640, height: 360 },
  audio: false
})
```

注意：

- 当前实现只申请摄像头，不申请麦克风。
- 因此唇形检测链路是成立的，但任何依赖真实语音的功能都要先核对采集策略。

### 8.3 句子模块的 AI 评分链路

`SentenceView.vue` 的实现比其他学习页多三步：

1. 上传视频到 `/learn/video`
2. 尝试从视频中提取音频，提交到 `/learn/aiEvaluation`
3. 用文本和分数请求 `/learn/aiImage`

这里有两个需要特别注意的点：

- 页面录制时 `audio: false`，理论上视频里没有有效音频轨。
- AI 接口的响应处理方式与通用 Axios 拦截器的返回格式存在潜在不一致，联调时需要优先确认。

---

## 9. 前后端接口清单

### 9.1 通用请求规则

统一封装文件：`src/apis/request.js`

规则如下：

- `baseURL = SERVER_URL`
- 超时时间：60 秒
- 如果本地存在 `store.user.token`，自动加：

```http
Authorization: Bearer <token>
```

- 成功响应默认返回：

```js
response.data.data
```

- 401 时：
  - 提示“请重新登录”
  - 清空本地用户信息
  - 跳转到登录页

### 9.2 用户模块接口

| 接口 | 方法 | 封装文件 | 页面调用位置 | 前端发送参数 | 前端期望返回 |
| --- | --- | --- | --- | --- | --- |
| `/user/login` | POST | `src/apis/user/login.js` | `LoginForm.vue` | `{ account, password }` | 用户对象，至少包含 `token` |
| `/user/register` | POST | `src/apis/user/register.js` | `RegisterForm.vue` | `{ phone, password }` | 用户对象，至少包含 `token` |
| `/user/update_info` | POST | `src/apis/user/updateInfo.js` | `DetailsForm.vue`、`ProfileView.vue` | 用户资料字段 | 无严格依赖，成功即可 |
| `/user/update_password` | POST | `src/apis/user/updatePassword.js` | 当前未使用 | 未接入 | 未知 |
| `/user/verify` | POST | `src/apis/user/verify.js` | `RetrieveForm.vue`、`PasswordView.vue` | `{ phone, name, email }` | 当前页面只打印结果，未闭环 |

### 9.3 学习模块接口

| 接口 | 方法 | 封装文件 | 主要调用位置 | 前端发送参数 | 前端期望返回 |
| --- | --- | --- | --- | --- | --- |
| `/learn/sidebar` | GET | `src/apis/learn/sidebar.js` | `SideBar.vue`、`HomeHeader.vue`、`DataView.vue` | `{ type }` | 分组列表，形如 `[{ group_id, data: [...] }]` |
| `/learn` | GET | `src/apis/learn/learn.js` | 四个学习页 | `{ name, type }` | 当前学习项详情 |
| `/learn` | POST | `src/apis/learn/learn.js` | 四个学习页、`TestView.vue` | `{ name, type, is_checkpoint }` | `{ next, is_checkpoint }` |
| `/learn/checkpoint` | GET | `src/apis/learn/checkpoint.js` | 四个学习页 | `{ group_id, type }`，其中前端参数名传入为 `name` | 题目数组 |
| `/learn/judge` | GET | `src/apis/learn/judge.js` | `PinYin.vue` | `{ name, type: "element" }` | `{ learned, no_tune_name }` |
| `/learn/video` | POST | `src/apis/learn/video.js` | 四个学习页、`CameraRecorder.vue` | `FormData(video, name)` | `{ same: boolean }` |
| `/learn/time` | POST | `src/apis/learn/time.js` | 四个学习页 | 无 | 成功即可 |
| `/learn/time` | GET | `src/apis/learn/time.js` | `DataView.vue` | `{ page_idx, page_size }` | 学习时长列表 |
| `/learn/aiEvaluation` | POST | `src/apis/learn/ai.js` | `SentenceView.vue` | `FormData(audio, name)` | AI 评分结果 |
| `/learn/aiImage` | GET | `src/apis/learn/ai.js` | `SentenceView.vue` | `{ text, score }` | AI 图片地址 |

### 9.4 已知响应数据结构

#### `/learn/sidebar`

前端使用的数据结构：

```json
[
  {
    "group_id": 1,
    "data": [
      {
        "id": 1,
        "name": "a",
        "learned": true
      }
    ]
  }
]
```

#### `/learn`

前端学习页常用字段：

```json
{
  "id": 2,
  "name": "你",
  "desc": "",
  "spells": "n i",
  "video_uuid": "",
  "spell_pic_uuid": "",
  "relation_chars": []
}
```

不同学习类型字段略有差异：

- 音素、单字、词语、句子均共用 `/learn`
- 单字/词语/句子更依赖 `spells`
- 音素/单字可能用到 `spell_pic_uuid`
- 音素/单字/词语可能展示 `relation_chars`

#### `/learn/checkpoint`

前端期望结构：

```json
[
  {
    "name": "a",
    "video_uuid": "xxx",
    "options": [
      { "name": "a" },
      { "name": "o" }
    ]
  }
]
```

#### `/learn/video`

前端只使用：

```json
{
  "same": true
}
```

#### `/learn/time`

前端读取字段：

```json
[
  {
    "time_int": 20241205,
    "learn_time": 360
  }
]
```

其中：

- `time_int` 用于推导日期
- `learn_time` 单位按前端写法推断为秒

---

## 10. 关键文件速查

| 文件 | 作用 |
| --- | --- |
| `src/main.js` | 应用入口 |
| `src/router/index.js` | 路由定义 |
| `src/router/RouteGuard.js` | 登录态守卫 |
| `src/apis/request.js` | Axios 统一封装 |
| `src/constants/request.js` | 后端地址 |
| `src/utils/path.js` | 资源路径拼接、业务类型映射 |
| `src/components/home/SideBar.vue` | 学习导航与解锁逻辑 |
| `src/components/home/HomeHeader.vue` | 顶部导航与进度 |
| `src/views/home/learn/PhonemeView.vue` | 音素学习主逻辑 |
| `src/views/home/learn/SentenceView.vue` | 句子学习与 AI 功能 |
| `src/views/home/learn/TestView/TestView.vue` | 检查点答题逻辑 |
| `src/views/home/user/DataView.vue` | 学习统计与图表 |

---

## 11. 如何修改这个项目

### 11.1 修改后端地址

直接改：

- `src/constants/request.js`

如果要区分开发/测试/生产环境，建议重构为：

- `.env.development`
- `.env.production`
- `import.meta.env`

### 11.2 新增一个接口

建议步骤：

1. 在 `src/apis/user` 或 `src/apis/learn` 下新增封装文件
2. 统一走 `request(...)`
3. 如果返回结构不是 `response.data.data`，考虑：
   - 单独在调用处兼容
   - 或调整拦截器
4. 在对应页面引入并调用

### 11.3 修改学习页展示

常见入口：

- 结构/流程：`src/views/home/learn/*.vue`
- 左侧列表与解锁：`src/components/home/SideBar.vue`
- 顶部大类导航：`src/components/home/HomeHeader.vue`
- 视频播放：`src/components/home/learn/VideoPlayer.vue`
- 拼音跳转：`src/components/home/learn/PinYin.vue`

### 11.4 修改用户资料页

入口文件：

- `src/views/home/user/ProfileView.vue`
- `src/views/home/user/PasswordView.vue`
- `src/views/home/user/PhoneView.vue`
- `src/components/home/user/UserNav.vue`

### 11.5 新增一个学习类型

如果未来要增加新的学习类别，不是只加一个页面就够，需要同时调整：

1. `src/router/index.js` 新增路由
2. `src/utils/path.js` 增加 `typeMap` 和 `UITypeMap`
3. `src/components/home/HomeHeader.vue` 增加头部菜单项
4. `src/components/home/SideBar.vue` 确认列表映射与默认跳转
5. `src/views/home/user/DataView.vue` 增加统计逻辑
6. 新增对应的学习页和检查点逻辑
7. 后端补充 `/learn/sidebar`、`/learn`、`/learn/checkpoint` 对应类型支持

---

## 12. 当前实现状态与已知问题

这部分很重要，接手前建议先看。

### 12.1 已完成的主流程

- 登录、注册
- 注册后补全资料
- 音素/单字/词语/句子学习页主体
- 学习视频提交与通过/未通过反馈
- 检查点答题
- 学习时长统计图

### 12.2 未闭环或明显未完成的功能

- `RetrieveForm.vue`
  - 只调用了 `/user/verify`
  - 没有进入“设置新密码”的闭环
  - 没有调用 `/user/update_password`
- `PasswordView.vue`
  - 与找回密码一样，只做身份校验，未真正修改密码
- `PhoneView.vue`
  - 只有表单，没有任何接口调用
- `ProfileView.vue`
  - 可以提交修改，但没有“拉取当前用户资料并回填”的逻辑
- 头像上传
  - 仍指向 mock 地址，不是实际后端接口

### 12.3 数据统计上的缺口

- 用户中心的“累计学习词语”写死为 `0`
- `DataView.vue` 没有拉取词语 sidebar 数据，因此词语统计未接通

### 12.4 媒体/AI 相关风险

- 录制时 `audio: false`，句子模块 AI 评分可能拿不到真实语音
- AI 接口的结果解析与通用响应拦截器存在潜在契约不一致

### 12.5 工程层面的改进建议

- 将后端地址从硬编码改为环境变量
- 为用户资料增加“查询当前资料”接口和页面回填
- 补齐找回密码、修改密码、改绑手机闭环
- 为关键学习流程补充错误态和空态处理
- 增加基础测试或至少增加联调文档

---

## 13. 二次开发建议

建议优先做这几件事：

1. 把 `src/constants/request.js` 改成环境变量配置
2. 先联调确认全部接口的真实响应结构
3. 补齐用户中心未完成功能
4. 修正句子模块的音频采集策略
5. 给学习模块写一份接口 mock 或联调样例

这样做之后，项目的可维护性会明显提升。

---

## 14. 快速上手清单

新同学第一次接手时，建议按这个顺序操作：

1. 配置开发环境（我用的是vscode+拓展（网上可以找到，前端开发用到的拓展还挺多），主要是用习惯了+有容易上手的vibe coding）
2. 安装 Node 18+ 和 pnpm
3. 执行 `pnpm install`
4. 修改 `src/constants/request.js`，确认连接的后端环境
5. 执行 `pnpm dev`
6. 先走一遍登录 -> 学习 -> 用户中心流程
7. 对照本文件第 12 节确认哪些功能当前未闭环
8. 修改业务前，先从 `src/apis/request.js` 和对应页面的数据流看起

这会比直接从单个页面开始改更稳。
