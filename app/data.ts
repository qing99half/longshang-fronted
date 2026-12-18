export const host = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");
export const live = !!process.env.NEXT_PUBLIC_SITE_URL;
export const news = "https://hn.rednet.cn/content/646043/63/16331593.html";
export const nav = [
  ["/", "首页"],
  ["/learning/", "活动研学"],
  ["/technology/", "农业科技"],
  ["/#cases", "实践案例"],
  ["/about/", "关于我们"],
];
export const metrics = [
  ["空气温度", "℃", "观察昼夜温差"],
  ["相对湿度", "%RH", "配合气温理解空气湿度"],
  ["大气压", "kPa", "记录测点气压变化"],
  ["二氧化碳", "ppm", "了解测点附近的气体浓度"],
  ["光照度", "lx", "对比不同时段的光照"],
  ["土壤温度", "℃", "比较同一深度的土温"],
  ["体积含水率", "%VWC", "观察降雨或灌水前后的水分变化"],
  ["电导率", "µS/cm", "结合温度和水分观察变化"],
  ["酸碱度", "pH", "对照同一测点的酸碱度变化"],
];
export type PageInfo = {
  title: string;
  tag: string;
  desc: string;
  img: string;
  blocks: string[][];
  links: string[];
};
const education = [
  "learning/labor",
  "learning/family",
  "learning/field-class",
  "cases/shaoshan",
  "cases/jiangshe",
  "services/adoption",
];
const tech = [
  "technology/terminal",
  "technology/monitoring",
  "solutions/smart-farm",
  "guides/nine-metrics",
  "guides/missing-data",
  "learning/field-class",
];
export const pages: Record<string, PageInfo> = {
  learning: {
    title: "活动研学",
    tag: "Field Education",
    img: "learning",
    desc: "从韶山的红色文旅到姜畲的农事体验，跟着农时走进田间，带一份自己的观察记录回到课堂。",
    blocks: [
      [
        "学校与团体",
        "从半日的农事观察到跨学年的轮换劳动，按课程目标、参与人数和当季农事共同设计。",
      ],
      [
        "家庭与社区",
        "从一株作物开始认识土地。当前暂无公开报名场次，可先咨询适合的季节与活动安排。",
      ],
    ],
    links: education,
  },
  technology: {
    title: "农业科技",
    tag: "Field Technology",
    img: "technology",
    desc: "两次巡田之间，田里发生了什么？从地下的探头到手中的趋势图，追踪一条环境记录。",
    blocks: [
      [
        "气象与土壤双路采集",
        "气象盒与土壤探头分别接入采集终端。实验室已完成双路通信测试，现场能力需结合实际设备和布点确认。",
      ],
      [
        "让数据回到田间",
        "结合种植阶段、天气和设备状态，安排现场复测。每条记录保留采样时间，避免把失联误判为环境变化。",
      ],
    ],
    links: tech,
  },
  "learning/labor": {
    title: "一块田，一个学年",
    tag: "高校劳动实践 · 课程设计示例",
    img: "learning",
    desc: "同一块田，在不同季节留给学生不同的任务。通过轮换劳动、持续观察和返校总结，把一次下田延伸到一个学年。",
    blocks: [
      [
        "01　认领观察任务",
        "学生按组记录地块、天气和作物长势，先向现场老师了解当季农事，再分工参与播种、管护或采收。",
      ],
      [
        "02　下一组接着做",
        "教学周可按双周轮换，前一组留下劳动记录和下次要核查的问题。遇到考试或不适宜的天气，调整日期和任务。",
      ],
      [
        "03　把变化带回课堂",
        "按季整理观察卡、授权照片和学生反思，形成班级实践档案。此为学年课程构想，具体频次与场地待双方确认。",
      ],
    ],
    links: ["learning", "learning/field-class", "cases/jiangshe"],
  },
  "learning/family": {
    title: "一家人的田野观察课",
    tag: "亲子与社区 · 活动示例",
    img: "learning",
    desc: "和家人一起辨认叶片、观察土壤、了解作物从田间到餐桌的过程。具体内容随季节和接待条件调整。",
    blocks: [
      [
        "春播与秋收",
        "在现场人员带领下，春天观察种子萌发，夏季记录叶片变化，秋季跟着农户认识成熟的果实，冬季整理一年的观察。",
      ],
      [
        "安排一次团体到访",
        "咨询时说明参与年龄段、人数和预计月份，便于确认活动时长、步行距离与场地条件。接待地点、适龄要求、费用和改期规则以确认后的行程为准。",
      ],
    ],
    links: ["learning", "services/adoption", "cases/jiangshe"],
  },
  "learning/field-class": {
    title: "雨后，土壤里的水去哪了？",
    tag: "智慧农业研学 · 90 分钟课程示例",
    img: "learning",
    desc: "把土壤含水率变成一堂可观察、可记录、可讨论的田间科学课。每组完成一张测点观察卡。",
    blocks: [
      [
        "00–30 分钟　提出猜想",
        "用 10 分钟讨论雨水会流向哪里，再用 20 分钟观察垄顶与垄沟的不同，标记位置和天气。",
      ],
      [
        "30–50 分钟　读取探头",
        "对照相同深度的体积含水率记录，留意采样时间和单位。没有有效读数时，改用注明来源的示例数据。",
      ],
      [
        "50–90 分钟　绘图与复盘",
        "用 25 分钟把数据画成折线，缺测时保留空白。最后 15 分钟各组解释观察结果，提出下一次复测的问题。",
      ],
    ],
    links: ["learning", "guides/nine-metrics", "guides/missing-data"],
  },
  "cases/shaoshan": {
    title: "韶山 · 红色文旅实践",
    tag: "实践回顾　/　2025",
    img: "field",
    desc: "据项目组活动汇总，2025 年团队在韶山开展了 3 场红色文旅活动。",
    blocks: [
      [
        "从家乡故事到田间生活",
        "韶山的红色文化与乡村生活构成两条观察线。为后续团体设计行程时，可从一段地方故事出发，沿途记录村落、田地与人的日常。",
      ],
      [
        "活动与认养分别记录",
        "团队还在韶山村大冲组开展菜土认养和农事体验实践。首批 5 笔地块服务签约单独统计，不计入文旅活动场次。",
      ],
    ],
    links: ["learning", "services/adoption", "cases/jiangshe"],
  },
  "cases/jiangshe": {
    title: "姜畲 · 我在姜畲有丘田",
    tag: "实践回顾　/　2025–2026",
    img: "field",
    desc: "在湘潭市雨湖区姜畲镇，农耕体验、研学实践和城乡家庭通过一块田建立联系。",
    blocks: [
      [
        "2025　农文旅研学",
        "据项目组汇总，姜畲镇开展了 1 场农文旅研学活动，与韶山 3 场红色文旅活动合计服务百余人次。",
      ],
      [
        "2026.09.29　项目启动",
        "在「我在姜畲有丘田」启动活动中，姜农发公司与湘潭大学垄上田园团队签约，合作方向涵盖研学实践、客源组织和农产品产销对接。",
      ],
      [
        "同一片田，不同的体验",
        "启动活动中，大学生和老年团队分别参加劳动研学和田园休闲活动，体验种植与采收。此次活动单列为 2026 年合作进展。",
      ],
    ],
    links: ["learning/labor", "learning/family", "cases/shaoshan"],
  },
  "technology/terminal": {
    title: "田间数据采集终端",
    tag: "硬件研发　/　V10 结构示意",
    img: "technology",
    desc: "气象盒和土壤探头分别接入主控板，终端定时读取九项环境参数，通过蜂窝网络提交记录。",
    blocks: [
      [
        "上盖、主板和底壳",
        "分体设计为供电、通信和传感器端子预留位置。外壳与板卡在装配时需要复核孔位、接口高度和线缆引出位置。",
      ],
      [
        "从采样到上报",
        "主控板通过双路 Modbus RTU 读取探头，借助 4G 通信模块以 MQTT 传输数据。环境样本与运行状态分开记录。",
      ],
      [
        "实验室与现场",
        "已完成新一代采集终端双路通信测试。实装板型、供电、网络和探头位置需按场地复核。页面三维模型用于解释结构。",
      ],
    ],
    links: ["technology", "guides/nine-metrics", "solutions/smart-farm"],
  },
  "technology/monitoring": {
    title: "农场与家庭的两种视角",
    tag: "环境监测　/　移动端",
    img: "technology",
    desc: "农场管理者关注设备状态和异常复查，认养家庭关心作物近况和管护过程。",
    blocks: [
      [
        "农场管理者",
        "查看设备状态、历史趋势和阈值信息。环境变化异常时先核实采样时间与传感器连接，再结合现场情况安排复测。",
      ],
      [
        "认养家庭",
        "按有效认养记录和实际授权查看对应园区的服务信息。共享测点数据反映探头附近环境，不能直接代表每一户的全部地块。",
      ],
    ],
    links: ["technology", "services/adoption", "guides/missing-data"],
  },
  "solutions/smart-farm": {
    title: "近郊农场监测部署",
    tag: "智慧农场　/　实施路线",
    img: "technology",
    desc: "先勘察场地，再确定布点、供电与复测流程。让每个测点的读数都有明确的适用范围。",
    blocks: [
      [
        "01　现场勘察",
        "记录作物、地形、灌水口和供电条件，检查移动网络，明确各测点要回答的问题。",
      ],
      [
        "02　安装与比对",
        "记录垄位、埋深和安装方向。对照现场复测值检查采集与页面显示，标记测点变更时间。",
      ],
      [
        "03　日常维护",
        "农场负责现场巡查，技术团队协助核查设备通信和数据。合作前共同确定复测频率、维护边界与交接方式。",
      ],
    ],
    links: ["technology", "technology/terminal", "technology/monitoring"],
  },
  "guides/nine-metrics": {
    title: "田间监测的九项指标",
    tag: "技术手册　/　01",
    img: "technology",
    desc: "气象盒采集五项空气与光照指标，土壤探头采集四项地下环境指标。",
    blocks: [
      [
        "读懂测点的边界",
        "同一块田里的土质和灌水条件也会不同。解读土壤数据前，应先确认探头埋深、土质和校准条件。",
      ],
      [
        "哪些结论不能直接推出？",
        "电导率受含水率等因素影响，不能直接换算为施肥量。当前九项实测指标不包含氮、磷、钾。",
      ],
    ],
    links: ["guides/missing-data", "learning/field-class", "technology"],
  },
  "guides/missing-data": {
    title: "断线时，含水率是零吗？",
    tag: "技术手册　/　02",
    img: "technology",
    desc: "探头断线意味着没有可用读数。折线应该留空，保留上次有效采样的时间。",
    blocks: [
      [
        "示例　一次中断的采样",
        "08:00 读数为 23.8 %VWC，08:10 探头失联，08:20 读数为 24.1 %VWC。中间时刻没有有效数据，不能补零或跨缺口连线。",
      ],
      [
        "现场如何复查？",
        "核实设备在线状态、探头连接和采样时间，恢复后用新的有效读数对照现场复测记录。历史缺口仍然保留。",
      ],
    ],
    links: ["technology", "guides/nine-metrics", "learning/field-class"],
  },
  "services/adoption": {
    title: "认养一块田",
    tag: "田园服务　/　地块认养",
    img: "field",
    desc: "到场参加当季劳动，或与农场约定日常管护。每一块认养田都需要说清位置、期限与参与方式。",
    blocks: [
      [
        "在场与远程",
        "到场劳动需结合天气和作物阶段预约。远程了解田间变化时，以实际提供的管护记录与授权范围为准。",
      ],
      [
        "咨询前需要了解什么？",
        "请提前确认种植品类、现场管护内容、到访安排和收获分配。家庭年费配送方案尚在验证，当前不提供线上购买。",
      ],
    ],
    links: ["learning/family", "technology/monitoring", "cases/shaoshan"],
  },
  about: {
    title: "关于垄上田园",
    tag: "About Longshang",
    img: "field",
    desc: "垄上田园源起于湘潭大学。我们把田间设备研发、农场服务与研学活动放在同一片土地上实践。",
    blocks: [
      [
        "从农场的问题出发",
        "巡田有间隔，作物生长却从未停下。团队研制采集终端、开发监测软件，也跟着农户记录真实的管护过程。",
      ],
      [
        "和更多人一起下田",
        "在韶山和姜畲，我们开展文旅与农事研学。学生、家庭与社区在这里认识作物，也认识每天照料土地的人。",
      ],
    ],
    links: ["learning", "technology", "cases/jiangshe"],
  },
  contact: {
    title: "联系合作",
    tag: "Get in touch",
    img: "field",
    desc: "告诉我们你希望组织的活动，或农场想解决的具体问题。",
    blocks: [],
    links: ["learning", "technology"],
  },
};
export const isTech = (slug: string) =>
  /^(technology|guides|solutions)/.test(slug);
export const cases = ["cases/shaoshan", "cases/jiangshe"];
