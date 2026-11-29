// Put replacement images and video in assets/ and update their paths below.
window.PORTFOLIO = {
  brand: "BaiNiao",
  headline: ["BaiNiao"],
  subtitle: "Hi～这里是我的作品集。我会为你展示业务规划迭代、界面视觉&动效、AI\u00A0Coding+全流程提效、制定业务规范的落地项目，欢迎来到我的舞台！",
  hero: { image: "assets/hero-nov29-poster.jpg", video: "assets/hero-nov29.mp4", alt: "Silver-haired character lit by a warm rim light" },
  media: {
    profile: { image: "assets/profile-portrait-unframed.jpg", alt: "红色背景中佩戴银框眼镜的银发角色" },
    experience: { image: "assets/experience-portrait.jpg" }
  },
  profileIntro: "你好，我是林梓勋，也可以叫我白鸟。\n一名坐标在上海的产品体验设计师，\n有2年以上C端产UX/UI设计经验。",
  bio: "“日常擅于梳理业务历史，规划业务方向，利用ai快速落地并验证想法的设计师。”",
  skills: ["交互设计", "界面设计", "动效和动画设计", "AI自动化工作流", "Vibe Coding"],
  experience: [
    { title: "字节跳动 · 抖音生活服务", period: "2024–2026", description: "负责抖音团购、同城、独立卡体验设计优化，并从0～1 Vibe Coding搭建AI设计实验平台，方便团队成员上传、查询、分享实验结果。" },
    { title: "腾讯 · QQ 浏览器（实习）", period: "2023", description: "负责影视垂类搜索业务，为提升用户认可度，在影视搜索结果中做沉浸式体验改版。覆盖1000w日搜索量，人均视频点击量+10.6%。" },
    { title: "广州美术学院", period: "2020–2024", description: "本科期间就读于交互设计专业，同时担任交互设计班班长、心理协会社长，并曾获优秀奖学金。" }
  ],
  projects: [
    { slug: "multi-card", title: "多个需求持续优化多卡框架", type: "独立卡", firstPage: 4, lastPage: 15 },
    { slug: "gallery", title: "AI 设计实验数据平台", type: "0–1 专项", firstPage: 16, lastPage: 22 },
    { slug: "ai-price-watch", title: "抖音团购新增 AI 蹲好价能力", type: "团购首页", firstPage: 23, lastPage: 28 },
    { slug: "travel-framework", title: "酒旅行业化框架定义", type: "独立卡", firstPage: 29, lastPage: 35 }
  ]
};
