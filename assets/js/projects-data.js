/*
 * 项目作品集 · 静态内容
 * 只放脱敏后的项目介绍；不要将原项目里的密钥、域账号、证书、联系方式写进这里。
 * 以后补演示截图 / 视频：把文件放进 assets/media/<project-id>/，再填写对应 media 字段。
 */
window.PORTFOLIO_DATA = {
  brand: {
    title: "项目作品集",
    meta: "PORTFOLIO · 2026",
  },
  projects: [
    {
      id: "nearby",
      index: "01",
      navLabel: "附近的人",
      title: "附近的人",
      role: "后端开发",
      category: "LBS 社交 · 即时通讯 App",
      headline: "让附近的人，真正聊起来。",
      overview:
        "一款基于地理位置的陌生人社交 App：用户可以查看附近的人与个人主页，通过文字、语音、图片和视频实时聊天，并拥有实名认证、安全防护与完整的账号体系。",
      facts: [
        { label: "项目类型", value: "LBS 社交 App" },
        { label: "我的角色", value: "后端开发" },
        { label: "负责范围", value: "API · 数据库 · IM · 部署" },
        { label: "技术关键词", value: "ThinkPHP 8 · Redis GEO · 自研 IM" },
      ],
      responsibilities: [
        {
          title: "后端 API 与数据库",
          detail: "设计并实现账号、附近、社交、消息、上传等模块的 REST API 与数据表。",
        },
        {
          title: "附近推荐与实时通信",
          detail: "用 Redis GEO 实现附近查询，用 Workerman + WebSocket 搭建自研 IM，处理在线状态、未读与已读回执。",
        },
        {
          title: "第三方服务与安全",
          detail: "接入 JWT 鉴权、阿里云 OSS / 短信、实名认证与 DCloud 推送，并加入接口限流和内容过滤。",
        },
        {
          title: "部署与后台",
          detail: "负责服务器部署、环境配置与 BuildAdmin 后台，支撑内容与用户运营。",
        },
      ],
      modules: [
        {
          no: "01",
          title: "LBS 附近发现",
          detail: "基于 Redis GEO 做附近用户检索，支持距离计算、性别 / 年龄 / 区县筛选，并展示在线状态与实名标识。",
        },
        {
          no: "02",
          title: "自研即时通讯",
          detail: "Workerman + WebSocket 长连接，覆盖文本、语音、图片、视频消息，以及会话、未读 / 已读回执、离线消息和聊天记录搜索。",
        },
        {
          no: "03",
          title: "账号与安全",
          detail: "验证码 / 密码 / 一键登录、JWT 鉴权、实名认证、黑名单、内容过滤与接口限流，覆盖完整账号生命周期。",
        },
        {
          no: "04",
          title: "存储与运营支撑",
          detail: "阿里云 OSS 媒体存储、DCloud 推送、反馈投诉，以及 BuildAdmin 后台的数据与内容管理。",
        },
      ],
      stack: [
        { label: "语言 · 框架", items: ["PHP 8.2", "ThinkPHP 8", "JWT"] },
        { label: "数据 · 缓存", items: ["MySQL 8", "Redis GEO"] },
        { label: "即时通讯", items: ["Workerman", "WebSocket"] },
        {
          label: "服务 · 运维",
          items: ["阿里云 OSS", "阿里云短信", "DCloud 推送", "BuildAdmin", "Nginx", "Docker"],
        },
      ],
      media: { screenshots: [], video: null },
    },
    {
      id: "fuyao",
      index: "02",
      navLabel: "扶摇咨询",
      title: "扶摇咨询",
      role: "前后端开发（二次开发）",
      category: "国学咨询 · 移动端 App + 网页端",
      headline: "从需求到上线，在真实产品上持续交付。",
      overview:
        "面向命理、塔罗咨询场景的线上产品，包含移动端与网页版，覆盖咨询套餐下单、即时聊天、直播、语音 / 视频连麦、订单、评价、钱包等核心业务。",
      facts: [
        { label: "项目类型", value: "国学咨询类应用" },
        { label: "我的角色", value: "前后端开发（二次开发）" },
        { label: "负责范围", value: "页面 · 接口 · 数据库 · 部署" },
        { label: "技术关键词", value: "uni-app · FastAdmin · 全栈二次开发" },
      ],
      responsibilities: [
        {
          title: "前后端需求改造",
          detail: "围绕新的运营需求改页面、接口与业务逻辑，让需求在现有产品的真实数据与流程里落地。",
        },
        {
          title: "支付与权益链路",
          detail: "处理套餐下单、服务期与次数类权益、微信 / 支付宝 / 余额支付，以及首单返现和通话计费。",
        },
        {
          title: "余额数据一致性",
          detail: "用余额流水快照修正收支明细偏差，补齐资金变更的可追溯性，避免历史余额被倒推出错。",
        },
        {
          title: "部署与多端交付",
          detail: "负责数据库变更、线上部署、iOS / Android 打包与交付文档。",
        },
      ],
      modules: [
        {
          no: "01",
          title: "咨询套餐与权益",
          detail: "套餐下单、服务期内无限聊、每日免费额度、追问套餐与剩余次数展示。",
        },
        {
          no: "02",
          title: "支付与余额",
          detail: "微信 / 支付宝 / 余额支付，首单返现、通话计费与订单权益联动；通过余额流水快照修复收支明细偏差。",
        },
        {
          no: "03",
          title: "IM 与实时互动",
          detail: "文字 / 语音 / 图片 / 视频消息、直播互动与连麦通话，参与环信 IM 向 GoEasy 的迁移改造。",
        },
        {
          no: "04",
          title: "全链路交付",
          detail: "前端页面、后端接口、数据库变更、iOS / Android 打包、线上部署与运维。",
        },
      ],
      stack: [
        { label: "前端", items: ["uni-app", "Vue 2", "uView UI"] },
        { label: "后端", items: ["FastAdmin", "ThinkPHP 5.0", "PHP 7.4"] },
        { label: "数据", items: ["MySQL 5.7"] },
        { label: "服务", items: ["环信 / GoEasy", "微信 / 支付宝支付", "uni-push"] },
      ],
      beforeAfter: {
        intro: "同一入口、同一个 390 × 844 手机视口：左侧是旧版 H5 首页，右侧是当前线上首页。",
        before: {
          label: "改造前",
          english: "BEFORE",
          src: "./assets/media/fuyao/h5-before.png",
          alt: "改造前：旧版扶摇 H5 首页，标题为「扶摇咨询」，包含八个功能入口、暖色活动横幅和 1V1 咨询师列表。",
          caption: "旧版 H5 首页 · 2026-08-11 原版快照",
          width: 780,
          height: 1688,
        },
        after: {
          label: "改造后",
          english: "AFTER",
          src: "./assets/media/fuyao/h5-after.png",
          alt: "改造后：当前线上扶摇 H5 首页，标题为「扶摇」，显示新版功能图标、紫色活动横幅和蓝色私聊咨询按钮。",
          caption: "当前线上 H5 首页 · 2026-12-22 截图",
          width: 780,
          height: 1688,
        },
        summary:
          "从「扶摇咨询」到「扶摇」：旧版首页的八大功能入口与 1V1 咨询师列表保留下来；新版重做了主标题、功能图标、活动横幅、咨询师卡片与按钮配色，并把未登录访问先引到「本机号码一键登录」页。页面之外，前端还新增了首单免费活动页、套餐支付选择等页面和组件，并把原有的十年运势入口升级为统一跳转逻辑与原生页面。",
        points: [
          {
            label: "品牌与登录",
            detail: "顶部主标题由「扶摇咨询」变为「扶摇」；未登录访问新版 H5 时，先进入手机号登录页。",
          },
          {
            label: "首页视觉",
            detail: "保留八大功能入口与 1V1 列表，重做图标、活动横幅、咨询师卡片和按钮配色，新增「首荐」「地区」等信息标签。",
          },
          {
            label: "不止换新",
            detail: "新增首单免费活动页、套餐支付选择等页面和组件；十年运势从通用分类入口补齐为统一跳转逻辑与原生下单页；页面路由由 61 增至 65。",
          },
        ],
        stats: [
          { label: "页面路由", value: "61 → 65" },
          { label: "前端文件", value: "993 → 1088" },
          { label: "工程版本", value: "3.6.7 → 8.9.8" },
        ],
        footnote:
          "两张截图均为 390 × 844 手机视口、2× 像素密度；改造后截图为登录后的当前线上首页。",
      },
      media: { screenshots: [], video: null },
    },
    {
      id: "mall",
      index: "03",
      navLabel: "商城项目",
      title: "商城项目",
      role: "前端开发",
      category: "多模块电商 · 直播 · 社区",
      headline: "在一套前端里，串起交易、社区与直播。",
      overview:
        "一个覆盖商品浏览、下单支付、社区互动、直播、即时聊天和商家经营的移动端商城，页面与交互链路较长。",
      facts: [
        { label: "项目类型", value: "多模块电商 App" },
        { label: "我的角色", value: "前端开发" },
        { label: "负责范围", value: "页面 · 组件 · 状态 · 联调" },
        { label: "技术关键词", value: "uni-app · Vue 2 · 多端前端" },
      ],
      responsibilities: [
        {
          title: "页面与交互",
          detail: "实现商品、订单、社区、直播、个人中心等业务页面，把复杂的操作流程串成顺畅的交互。",
        },
        {
          title: "公共组件与状态",
          detail: "封装可复用组件，管理跨页面状态和消息提醒，保持多模块的界面与交互一致。",
        },
        {
          title: "接口联调",
          detail: "对接商品、支付、订单、IM、直播、钱包等接口，处理加载、异常和边界状态。",
        },
        {
          title: "多端适配",
          detail: "基于 uni-app 适配 App 与 H5，处理自定义导航、安全区域和不同屏幕下的布局。",
        },
      ],
      modules: [
        {
          no: "01",
          title: "商品与交易",
          detail: "首页瀑布流与搜索筛选、商品详情、下单支付、订单物流、评价与售后。",
        },
        {
          no: "02",
          title: "社区与互动",
          detail: "帖子发布、评论点赞、投票、群组与消息提醒，让交易之外还有内容与社交。",
        },
        {
          no: "03",
          title: "直播与 IM",
          detail: "直播间、直播预约与管理、私聊 / 群聊、礼物打赏与红包。",
        },
        {
          no: "04",
          title: "商家与个人中心",
          detail: "商家主页、商品上架 / 改价 / 发货、钱包充值与提现、积分、关注与黑名单、地址管理。",
        },
      ],
      stack: [
        { label: "前端", items: ["uni-app", "Vue 2", "Vuex", "uView UI"] },
        { label: "即时通讯", items: ["腾讯云 IM", "uni-push"] },
        { label: "支付", items: ["微信支付", "支付宝支付"] },
        { label: "运行终端", items: ["App", "H5"] },
      ],
      media: { screenshots: [], video: null },
    },
  ],
};
