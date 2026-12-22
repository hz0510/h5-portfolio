# 项目作品集 · H5

一个纯静态、手机优先的三项目作品集：**附近的人 / 扶摇咨询 / 商城项目**。

- 顶部菜单切换三个项目，手机和电脑打开同一个网址都会自动适配。
- 纯 HTML + CSS + JavaScript，**不需要服务器、不需要构建、没有外部依赖**。
- 直接双击 `index.html` 就能预览；也可以发布到 GitHub Pages 得到公开网址。
- 三个项目都已填入演示截图和演示视频。
- 视频默认不下载，只显示封面；点击播放才加载。三支演示视频从 31.1 MB 压到 3.84 MB（减少 87.7%）。

## 预览

最简单：双击打开 [index.html](./index.html)。

也可以在本目录启动一个本地静态服务器（可选）：

```powershell
python -m http.server 8080
# 浏览器打开 http://localhost:8080/
```

## 三个页面

| 项目 | 标识 | 首页里展示的角色 | 强调色 |
|---|---|---|---|
| 附近的人 | `#nearby` | 后端开发 | 墨绿 |
| 扶摇咨询 | `#fuyao` | 前后端开发（二次开发） | 朱砂红 |
| 商城项目 | `#mall` | 前端开发 | 靛蓝 |

- 默认进入 `#nearby`；直接访问带标识的地址、刷新、前进后退都能回到对应项目。
- 无效的项目标识会回到第一个项目。
- 顶部菜单支持左右方向键、`Home`、`End` 切换。

## 文件结构

```text
.
├── index.html                       # 唯一页面：顶栏 + 内容容器 + 页脚
├── assets/
│   ├── css/style.css                # 视觉系统、响应式布局、占位卡样式
│   ├── js/projects-data.js          # 三个项目的全部文案（最常改这里）
│   ├── js/app.js                    # 路由、渲染、键盘交互
│   ├── favicon.svg
│   └── media/                       # 以后放真实截图、视频
├── docs/plans/                      # 设计文档与实施计划
├── tests/portfolio.test.mjs         # 自动化验收（可选，只用于开发）
├── package.json                     # 仅测试用，站点运行不需要 Node
├── .nojekyll                        # GitHub Pages 静态直出
└── README.md
```

## 修改项目资料

所有文案都在 [`assets/js/projects-data.js`](./assets/js/projects-data.js) 的 `window.PORTFOLIO_DATA` 里：

- `projects[].title / role / category / headline / overview`：标题、角色、定位、概览
- `facts`：首屏右侧“项目档案”卡
- `responsibilities`：我负责的内容（建议保持 4 条）
- `modules`：核心模块与亮点（建议保持 4 条）
- `stack`：技术栈分组
- `beforeAfter`：扶摇咨询专属的「改造前 / 改造后」五组对比（见下）
- `media.screenshots` / `media.video`：演示截图与视频

> 当前文案为已确认版本：**附近的人**后端的接口、数据、自研 IM、安全、第三方服务、后台与部署，以及**商城项目**前端的页面、组件、状态管理、接口联调与多端适配，都已在「我负责的内容」中展开；**扶摇咨询**这页的「我负责」仍是暂定提炼，后续按最初版本与当前版本的差异再具体回填。
> 不要把原项目中的密钥、账号、证书、真实域名、联系方式写进这里 —— 这个仓库会公开。

## 补充演示截图和视频

目录已经按项目预留：

```text
assets/media/nearby/    # 附近的人
assets/media/fuyao/     # 扶摇咨询
assets/media/mall/      # 商城项目
```

1. 把图片或视频放进对应目录，文件名用英文、数字、短横线。
2. 在 `assets/js/projects-data.js` 对应项目的 `media` 中填**相对路径**（`./assets/...`）：

```js
media: {
  screenshots: [
    {
      src: "./assets/media/nearby/01-nearby-list.jpg",
      alt: "附近用户列表界面截图",
      caption: "附近用户列表"
    },
    {
      src: "./assets/media/nearby/02-chat.jpg",
      alt: "即时聊天界面截图",
      caption: "即时聊天"
    }
  ],
  video: {
    src: "./assets/media/nearby/demo.mp4",
    poster: "./assets/media/nearby/demo-cover.jpg",
    caption: "附近的人 · 功能演示"
  }
}
```

- 最多展示 3 个截图位；数组里没填的仍显示“演示截图 0N · 待补充”。
- `video: null` 时显示 16:9 视频占位；填了 `src` 就变成可播放的视频控件。
- 占位时是 4:3；填入真实截图后按图片自身比例显示（扶摇演示截图是 780 × 1688，附近的人演示截图约 780 × 1540 竖屏），并可用 `width`、`height` 预留尺寸避免布局跳动。
- 视频建议用 `.mp4`（H.264）；大文件先压缩再放，GitHub 单文件有 100MB 限制。
- 换图后刷新浏览器就能看到；纯静态页面不需要重新构建。

### 扶摇咨询当前的演示媒体

- 三张截图：`assets/media/fuyao/demo/01-dream.webp`（梦境解析）、`02-shouxiang.webp`（手相预测）、`03-report.webp`（心理图谱），均为 780 × 1688 的当前线上截图
- 视频：`assets/media/fuyao/demo/demo-480.mp4`，由提供的手机竖屏录屏压缩（480 × 984，24 fps，约 30.7 秒，H.264 + AAC，约 710 KB）
- 封面：`assets/media/fuyao/demo/demo-poster.webp`，取自视频开头的品牌画面；`orientation: "portrait"` 会套用居中竖屏框，视频本身用 `preload="none"`，点击播放前不下载

### 附近的人当前的演示媒体

- 三张截图：`assets/media/nearby/demo/01-nearby.webp`（附近列表与筛选）、`02-messages.webp`（消息会话列表）、`03-profile.webp`（我的：账号与设置）；由提供的三张截图缩放到 780 宽后转为 WebP
- 视频：`assets/media/nearby/demo/demo-480.mp4`，由提供的手机竖屏录屏压缩（480 × 984，24 fps，约 33.2 秒，H.264 + AAC，约 770 KB）
- 封面：`assets/media/nearby/demo/demo-poster.webp`，取自视频中的「附近的人」列表画面

### 商城项目当前的演示媒体

- 三张截图：`assets/media/mall/demo/01-home.webp`（首页：推荐与活动入口）、`02-product.webp`（商品详情与购买入口）、`03-my.webp`（我的：会员与个人中心）；由提供的三张截图缩放到 780 宽后转为 WebP
- 视频：`assets/media/mall/demo/demo-480.mp4`，由提供的手机竖屏录屏压缩（480 × 984，24 fps，约 66.7 秒，H.264 + AAC，约 2.36 MB）
- 封面：`assets/media/mall/demo/demo-poster.webp`，取自视频中的商城首页画面

### 扶摇咨询的「改造前后」五组对比

扶摇项目页的 `beforeAfter.cases` 里有 5 组真实截图，用标签页切换；每组电脑端左右排列、手机端上下排列，图片和说明都来自 `projects-data.js`：

1. `home`：H5 首页整页改版
2. `master`：师傅个人主页重做
3. `recharge`：通话充值弹窗重构（账号余额与实付金额已打码）
4. `first-order`：首单返现／新增「首单免费」活动页
5. `followup`：新增「10 次追问机会」聊天套餐界面（展示未购买时的入口状态）

- 图片位于 `assets/media/fuyao/h5/`；首页、师傅主页和首单活动页是完整首屏截图（780 × 1688，390 × 844 手机视口、2× 像素密度），充值弹窗和追问弹窗只截底部面板（780 宽）
- 截图统一为 WebP（质量 80），10 张共约 0.65 MB（原 PNG 约 4.14 MB，减少 83.8%）；打开扶摇项目时即以 `loading="eager"` 预加载，首页第一组两张还带 `fetchpriority="high"`，切换标签不再现等图片
- 第 4、5 组是新增能力：旧版没有同页，用同场景的旧版普通测算入口／聊天套餐弹窗作对照；`note` 里已经写明
- 要换图：覆盖同名文件，或改每组 `before.src`／`after.src`、`alt`、`width`、`height`
- 要改文案：改 `beforeAfter.intro`、每组 `title`／`tag`／`lead`／`summary`／`note`，以及 `alsoChanged`、`stats`
- 对比区只在图片上方保留「改造前 / 改造后」，图片下方不放日期 caption，也不放整段 footnote；具体来源日期只记录在桌面 `来源说明.md`
- 没放进截图的改动（IM、支付权益、十年运势、其他界面与稳定性）在 `alsoChanged` 里只用文字描述

对应的旧版 H5 快照和来源说明在桌面 `扶摇最初版本` 文件夹。旧版截图来自服务器原版快照，新版截图来自登录后的当前线上页面；截图时只做了读取和界面展示，没有下单或支付。

> 事实口径：旧版首页本来就有「未来十年运」这个分类入口，服务器上也有独立的旧 `/h5/`（十年运势）子站；最初的前端源码里没有的是 `pages/projects/tensyear` 原生页面、`common/tensyear.js` 统一入口逻辑及其下单页。新版是在原有入口上补齐与升级，不是从零新增「十年运势」功能。

## 自动化验收（可选）

站点本身不需要安装任何依赖。下面这些只是开发时验证布局和交互用：

```powershell
npm install
npm test
```

测试会用本机 Chrome 或 Edge 无头模式，覆盖 375 / 768 / 1440 宽度、无横向溢出、顶部切换、hash 深链/刷新/后退、键盘操作、占位符、`file://` 直接打开、无外部请求等。

## 发布到 GitHub Pages

不需要服务器。只要有公开的 GitHub 仓库，就能得到 HTTPS 公开地址：

1. 在 GitHub 新建一个空的 **Public** 仓库，例如 `h5-portfolio`。
2. 在本目录推送到 GitHub：

   ```powershell
   git remote add origin https://github.com/<你的用户名>/h5-portfolio.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**：Source 选 **Deploy from a branch**，Branch 选 **main**，目录选 **`/ (root)`**，保存。
4. 等 Actions / Pages 部署完成，网址是：

   ```text
   https://<你的用户名>.github.io/h5-portfolio/
   ```

5. 之后更新页面：改文件 → `git add . && git commit -m "..." && git push`，Pages 会自动重新部署。

注意：

- 免费 GitHub Pages 需要仓库是公开的。页面里没有原项目凭据，只有概览、职责和技术栈。
- 页面全部使用相对路径，所以在 `/h5-portfolio/` 子路径下能正常显示。
- 国内部分网络或运营商访问 GitHub Pages 可能偏慢，这一点无法保证；二维码/链接本身手机电脑都能打开。若之后想要更稳或更短，可以再考虑绑定自定义域名/其他静态托管，当前不需要。
- `node_modules/`、`.artifacts/` 等已在 `.gitignore` 里，不要提交。

## 当前仍待补

- [ ] 扶摇咨询：对比最初版本与当前版本代码，把「我负责」改成有依据的具体改动。
- [ ] 可选：个人姓名、一句话介绍、GitHub / 邮箱等联系方式（目前未放，避免编造）。
