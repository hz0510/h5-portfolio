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
      category: "LBS 社交 · 自研 IM App",
      headline: "让附近的人，真正聊起来。",
      overview:
        "一款基于地理位置的陌生人社交 App：用户可以查看附近的人与个人主页，通过文字、语音、图片和视频实时聊天，并拥有实名认证、安全防护与完整的账号体系。后端基于 ThinkPHP 8 与 Workerman，覆盖 RESTful API、账号与安全、LBS、自研 IM、第三方服务、BuildAdmin 后台与服务器部署。",
      facts: [
        { label: "项目类型", value: "LBS 社交 App" },
        { label: "我的角色", value: "后端开发" },
        { label: "负责范围", value: "API · 数据库 · 自研 IM · 部署" },
        { label: "技术关键词", value: "ThinkPHP 8 · Redis GEO · 自研 IM" },
      ],
      responsibilities: [
        {
          title: "后端架构与业务 API",
          detail: "负责账号、附近、社交、消息、上传、反馈等模块的后端：设计 MySQL 数据表与 Redis 缓存，编写模型、验证器、服务层、控制器、路由与中间件，交付 RESTful API。",
        },
        {
          title: "LBS 与自研 IM",
          detail: "基于 Redis GEO 实现位置上报、附近检索、距离计算和性别 / 年龄 / 区县筛选；用 Workerman + WebSocket 搭建自研 IM，落地在线状态、会话、文本 / 语音 / 图片 / 视频消息、离线消息、未读 / 已读回执、撤回、置顶、免打扰与聊天记录搜索。",
        },
        {
          title: "账号与安全",
          detail: "负责验证码 / 密码 / 一键登录、JWT 鉴权、单设备登录、实名认证、修改手机号、重置密码与注销冷静期；实现接口限流、敏感字段加密、内容过滤和黑名单。",
        },
        {
          title: "第三方服务、后台与部署",
          detail: "接入阿里云 OSS（媒体上传、临时签名 URL、生命周期清理）、阿里云短信、号码认证、腾讯地图逆地理与 DCloud 推送；负责 think-queue 异步任务、BuildAdmin 后台、服务器部署与日常运维。",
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
          detail: "用 think-queue 异步处理消息落库与离线推送；接入阿里云 OSS 媒体存储、DCloud 推送、反馈投诉与 BuildAdmin 后台运营管理。",
        },
      ],
      stack: [
        { label: "语言 · 框架", items: ["PHP 8.2", "ThinkPHP 8", "JWT"] },
        { label: "数据 · 缓存", items: ["MySQL 8", "Redis GEO", "think-queue"] },
        { label: "即时通讯", items: ["Workerman", "WebSocket"] },
        {
          label: "服务 · 运维",
          items: ["阿里云 OSS", "阿里云短信", "号码认证", "腾讯地图", "DCloud 推送", "BuildAdmin", "Nginx", "Docker"],
        },
      ],
      media: {
        screenshots: [
          {
            src: "./assets/media/nearby/demo/01-nearby.webp",
            alt: "附近的人列表页：顶部是当前城市「合肥市」和筛选栏，下方展示附近用户卡片，底部导航为附近、消息、漂流瓶、我的。",
            caption: "附近 · 列表与筛选",
            width: 780,
            height: 1542,
          },
          {
            src: "./assets/media/nearby/demo/02-messages.webp",
            alt: "消息页：顶部是开启通知提示，下方是会话列表，包含用户头像、昵称、最新消息和时间，底部导航当前选中「消息」。",
            caption: "消息 · 会话列表",
            width: 780,
            height: 1544,
          },
          {
            src: "./assets/media/nearby/demo/03-profile.webp",
            alt: "我的页：头像、昵称、实名状态与个人主页入口；下方是实名认证、修改手机号、修改密码、问题反馈、隐私设置、关于我们、注销账号和退出登录。",
            caption: "我的 · 账号与设置",
            width: 780,
            height: 1538,
          },
        ],
        video: {
          src: "./assets/media/nearby/demo/demo-480.mp4",
          poster: "./assets/media/nearby/demo/demo-poster.webp",
          caption: "附近的人 · 操作演示",
          type: "video/mp4",
          width: 480,
          height: 984,
          orientation: "portrait",
        },
      },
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
        intro:
          "五组同场景前后对照：三组是界面重做，两组是新增能力。其余没有放进截图的关键改动，放在后面的文字里。",
        cases: [
          {
            id: "home",
            no: "01",
            title: "H5 首页",
            tag: "整页改版",
            lead: "品牌、首页视觉与信息层级一起重做。",
            summary:
              "旧版「扶摇咨询」是暖金配色、旧图标和旧横幅；新版收为「扶摇」，换上一套新图标、新 Banner、新卡片标签与蓝紫按钮。八个功能入口和 1V1 咨询师列表的骨架保留，首屏观感完全更新。",
            before: {
              label: "改造前",
              english: "BEFORE",
              src: "./assets/media/fuyao/h5/01-home-before.webp",
              alt: "改造前：旧版扶摇 H5 首页，标题为「扶摇咨询」，包含八个功能入口、暖色活动横幅和 1V1 咨询师列表。",
              width: 780,
              height: 1688,
            },
            after: {
              label: "改造后",
              english: "AFTER",
              src: "./assets/media/fuyao/h5/01-home-after.webp",
              alt: "改造后：当前线上扶摇 H5 首页，标题为「扶摇」，显示新版功能图标、紫色活动横幅和蓝色私聊咨询按钮。",
              width: 780,
              height: 1688,
            },
          },
          {
            id: "master",
            no: "02",
            title: "师傅个人主页",
            tag: "整页重构",
            lead: "从资料卡式的信息展示，改成有主视觉和行动入口的转化页。",
            summary:
              "旧版是小圆头像、关注按钮、星级评分和「服务经历」；新版用全宽照片／视频区做主视觉，姓名、入驻时间和从业年限叠在媒体上，评分、咨询数、从业年限排成一行，擅长领域做成胶囊，底部固定「拨打视频」「私聊咨询」入口。",
            before: {
              label: "改造前",
              english: "BEFORE",
              src: "./assets/media/fuyao/h5/02-master-before.webp",
              alt: "改造前：旧版老师详情页，圆形头像、关注按钮、星级评分和服务经历。",
              width: 780,
              height: 1688,
            },
            after: {
              label: "改造后",
              english: "AFTER",
              src: "./assets/media/fuyao/h5/02-master-after.webp",
              alt: "改造后：当前线上老师详情页，顶部全宽照片上叠放姓名与从业年限，下方为评分、咨询数、擅长领域和悬浮咨询按钮。",
              width: 780,
              height: 1688,
            },
          },
          {
            id: "recharge",
            no: "03",
            title: "通话充值弹窗",
            tag: "支付面板重构",
            lead: "一个充值弹层，从只有套餐和支付按钮，升级成完整的收银台。",
            summary:
              "旧版是套餐网格加支付宝、微信两个大按钮；新版加入余额与「余额抵扣」、支付方式单选、动态「确认支付」金额和统一协议文案。「充值加送」角标也改成「充值立减」。",
            note: "截图只保留底部弹层；账号余额与实付金额已打码。",
            before: {
              label: "改造前",
              english: "BEFORE",
              src: "./assets/media/fuyao/h5/03-recharge-before.webp",
              alt: "改造前：旧版通话充值弹窗，六档通话包，底部是支付宝和微信支付两个橙色按钮。",
              width: 780,
              height: 894,
            },
            after: {
              label: "改造后",
              english: "AFTER",
              src: "./assets/media/fuyao/h5/03-recharge-after.webp",
              alt: "改造后：当前线上通话充值弹窗，在套餐下方新增余额、余额抵扣、支付宝与微信单选、确认支付按钮；金额数字已打码。",
              width: 780,
              height: 1054,
            },
          },
          {
            id: "first-order",
            no: "04",
            title: "首单返现",
            tag: "新增能力",
            lead: "新增「首单免费」活动页：先选择，支付成功后全额返还到余额。",
            summary:
              "旧版没有首单活动，新客直接进入普通测算入口；新版提供「姻缘分析／未来十年运／掌纹解析／塔罗问答」四选一，首单支付成功后全额返还到余额，下次消费可直接抵扣，返现规则与到账说明同屏展示。",
            note: "新增型对比：左图是旧版普通「姻缘分析报告」入口，右图是新增的「首单免费」活动页（已选「姻缘分析」）。",
            before: {
              label: "改造前",
              english: "BEFORE",
              src: "./assets/media/fuyao/h5/04-first-order-before.webp",
              alt: "改造前：旧版姻缘分析报告表单页，只有姓名、性别、生辰和立即咨询入口，没有首单活动或返现提示。",
              width: 780,
              height: 1688,
            },
            after: {
              label: "改造后",
              english: "AFTER",
              src: "./assets/media/fuyao/h5/04-first-order-after.webp",
              alt: "改造后：新版首单免费活动页，顶部写买任意一项测算 100% 返余额，四个测算入口中选中了姻缘分析，下方写明支付后立即返还到余额。",
              width: 780,
              height: 1688,
            },
          },
          {
            id: "followup",
            no: "05",
            title: "10 次追问",
            tag: "新增能力",
            lead: "聊天套餐改成双 Tab，新增「10 次追问机会」这一独立购买项。",
            summary:
              "旧版聊天里只有「选择咨询服务」的普通套餐列表；新版改成「聊天套餐／定制套餐」双 Tab，聊天套餐顶部新增「10 次追问机会」购买卡。购买后仅限当前老师使用，发文字、语音、图片、视频、卡片都按一条扣一次，共 10 次、不限时、仅可购买一次；用完回落到每天免费 5 条。",
            note: "新增型对比：左图是旧版「选择咨询服务」弹窗，右图是新版「聊天套餐」双 Tab 与追问购买卡；截图只保留弹层。",
            before: {
              label: "改造前",
              english: "BEFORE",
              src: "./assets/media/fuyao/h5/05-followup-before.webp",
              alt: "改造前：旧版聊天中的选择咨询服务弹窗，纵向排列多个普通咨询服务套餐，底部是去支付按钮。",
              width: 780,
              height: 1048,
            },
            after: {
              label: "改造后",
              english: "AFTER",
              src: "./assets/media/fuyao/h5/05-followup-after.webp",
              alt: "改造后：新版聊天套餐弹窗，顶部是聊天套餐和定制套餐双 Tab，聊天套餐列表顶部新增 10 次追问机会、仅限购买一次、24 元和立即购买按钮。",
              width: 780,
              height: 1048,
            },
          },
        ],
        alsoChanged: [
          {
            label: "IM 底层迁移",
            detail:
              "环信 WebIM 整体迁到 GoEasy：消息 Webhook 双写、历史记录合并、卡片消息映射、去重与补投处理，并持续修复语音、已读等消息体验。",
          },
          {
            label: "支付与权益",
            detail:
              "全 App 18 处付费入口统一预演；非首单余额自动抵扣、支持混合支付与按原支付结构退款；支付开关细到 3 场景 × 2 渠道；多订单按权益最优计算，追问次数和服务时长后台可配，师傅主动发起的通话对用户免费。",
          },
          {
            label: "十年运势与档案",
            detail:
              "「未来十年运」入口统一到 tensyear.js：新增 App 原生十年运势页、下单页和订单档案；网页端仍保留旧 H5 落地页。",
          },
          {
            label: "其他界面与稳定性",
            detail:
              "登录页的一键登录、验证码、密码三种模式 UI 重做；余额页新增语音额度；首页「私聊咨询」直达聊天；直播连麦记录、聊天记录加载优化、新用户欢迎语、下拉刷新、OPPO 审核隐藏和后台多师傅展示等。",
          },
        ],
        stats: [
          { label: "页面路由", value: "61 → 65" },
          { label: "前端文件", value: "993 → 1088" },
          { label: "工程版本", value: "3.6.7 → 8.9.8" },
        ],
      },
      media: {
        screenshots: [
          {
            src: "./assets/media/fuyao/demo/01-dream.webp",
            alt: "梦境解析页：深紫星空背景，上方是梦境描述输入框和黄色提交咨询按钮，下方是真实案例卡片。",
            caption: "梦境解析",
            width: 780,
            height: 1688,
          },
          {
            src: "./assets/media/fuyao/demo/02-shouxiang.webp",
            alt: "手相预测页：紫黑背景中是一只手掌线稿，周围环绕事业、爱情、健康、财富等图标，底部是开启探索按钮。",
            caption: "手相预测",
            width: 780,
            height: 1688,
          },
          {
            src: "./assets/media/fuyao/demo/03-report.webp",
            alt: "心理图谱页：深色界面展示心灵维度雷达图、近 7 日心理能量趋势曲线和本周状态摘要。",
            caption: "心理图谱",
            width: 780,
            height: 1688,
          },
        ],
        video: {
          src: "./assets/media/fuyao/demo/demo-480.mp4",
          poster: "./assets/media/fuyao/demo/demo-poster.webp",
          caption: "扶摇咨询 · 操作演示",
          type: "video/mp4",
          width: 480,
          height: 984,
          orientation: "portrait",
        },
      },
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
        "一个覆盖商品浏览、下单支付、社区互动、直播、即时聊天和商家经营的移动端商城，页面与交互链路较长。前端基于 uni-app + Vue 2，工作覆盖页面开发、公共组件、Vuex 状态管理、接口联调与 App / H5 适配。",
      facts: [
        { label: "项目类型", value: "多模块电商 App" },
        { label: "我的角色", value: "前端开发" },
        { label: "负责范围", value: "页面 · 组件 · 状态 · 联调 · 适配" },
        { label: "技术关键词", value: "uni-app · Vue 2 · Vuex" },
      ],
      responsibilities: [
        {
          title: "业务页面与交互",
          detail: "负责前端全部页面与交互：商品瀑布流首页、推荐 / 同城频道、搜索、商品详情、下单支付、订单物流、评价售后，以及社区、直播、私聊 / 群聊、商家和个人中心。",
        },
        {
          title: "公共组件与状态管理",
          detail: "用 Vuex 管理跨页面共享状态、列表数据、分页状态与消息未读 / 红点提醒；封装自定义 TabBar、弹层、瀑布流等复用组件，保持多模块的交互一致。",
        },
        {
          title: "接口联调",
          detail: "对接商品、订单、支付、社区、投票、直播、腾讯云 IM 与推送、钱包、积分等模块的接口，处理分页、加载、异常与边界状态。",
        },
        {
          title: "多端适配",
          detail: "基于 uni-app 适配 App 与 H5：处理自定义导航、状态栏、安全区域，以及不同屏幕下的响应式布局和交互细节。",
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
          detail: "帖子发布、评论点赞、投票、群组与消息提醒，让交易之外也有内容与社交。",
        },
        {
          no: "03",
          title: "直播与 IM",
          detail: "直播间、直播预约、私聊 / 群聊、礼物打赏与红包。",
        },
        {
          no: "04",
          title: "商家与个人中心",
          detail: "商家主页、商品管理、改价、发货、钱包充值与提现、积分、关注与黑名单、地址管理。",
        },
      ],
      stack: [
        { label: "前端", items: ["uni-app", "Vue 2", "Vuex", "uView UI"] },
        { label: "即时通讯与推送", items: ["腾讯云 IM", "腾讯云 Push"] },
        { label: "支付", items: ["微信支付", "支付宝支付"] },
        { label: "运行终端", items: ["App", "H5"] },
      ],
      media: {
        screenshots: [
          {
            src: "./assets/media/mall/demo/01-home.webp",
            alt: "商城首页：顶部活动入口和穿搭指南，推荐、同城、关注频道，轮播横幅与活动卡片，下方为商品推荐和底部导航。",
            caption: "首页 · 推荐与活动入口",
            width: 780,
            height: 1544,
          },
          {
            src: "./assets/media/mall/demo/02-product.webp",
            alt: "商品详情页：大图展示洗护商品，下方有价格与商品名称、商家信息，以及聊一聊和立即购买按钮。",
            caption: "商品详情 · 购买入口",
            width: 780,
            height: 1544,
          },
          {
            src: "./assets/media/mall/demo/03-my.webp",
            alt: "我的页面：头像昵称、积分、互动、关注、足迹统计，会员权益卡，常用功能入口和设置列表。",
            caption: "我的 · 会员与个人中心",
            width: 780,
            height: 1546,
          },
        ],
        video: {
          src: "./assets/media/mall/demo/demo-480.mp4",
          poster: "./assets/media/mall/demo/demo-poster.webp",
          caption: "商城项目 · 操作演示",
          type: "video/mp4",
          width: 480,
          height: 984,
          orientation: "portrait",
        },
      },
    },
  ],
};
