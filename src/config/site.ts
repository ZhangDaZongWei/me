export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProjectItem {
  name: string;
  description: string;
  href: string;
  year: string;
  tag?: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface PlaceItem {
  id: string;
  name: string;
  src: string;
  alt: string;
}

/**
 * 站点个人配置 —— 只需修改这里即可更新首页简介、社交链接、城市插画与项目列表
 */
export const SITE = {
  /** 你的名字或网名（同时显示在浏览器标题与页面顶部） */
  name: 'ZhangZongWei',
  /** 站点标题 */
  title: 'ZhangZongWei',
  /** 站点副标题 / SEO 描述 */
  description: '软件工程师，关注 Web 工程、开发工具与界面设计。记录技术实践与思考。',
  /** 部署后的正式域名（用于 RSS 与 Sitemap） */
  url: 'https://zhangdazongwei.github.io/me',
  /** 页面语言 */
  lang: 'zh-CN',
  /** 首页个人简介段落（保持 2~3 段简短精炼最有质感） */
  bio: [
    '你好，我是 ZhangZongWei。一名专注于 Web 架构、前端工程与 AI 工具链的开发者，喜欢打磨细节、做减法，把复杂的系统拆解成清晰而克制的实现。',
    '平时在这里记录我写代码时踩过的坑、读过的源码和一些关于工程效率的思考。相信好的软件应该像纸张一样安静、直接且耐用。',
  ],
  /** 首页「近期在做」短段落（灵感来自 /now 理念） */
  now: '最近在研究本地优先应用架构、静态站点构建优化，以及如何用更轻量的工具链提升日常写作与编码体验。',
  /** 首页右侧待过的城市插画列表（新增城市只需在 public/images/places/ 放图并追加一项） */
  places: [
    {
      id: 'beijing',
      name: '北京',
      src: '/images/places/beijing.jpg',
      alt: '北京城市地标水粉插画：天坛祈年殿、现代天际线与秋日银杏',
    },
    {
      id: 'wuhan',
      name: '武汉',
      src: '/images/places/wuhan.jpg',
      alt: '武汉城市地标水粉插画：黄鹤楼、长江大桥与春日樱花',
    },
    {
      id: 'zhuhai',
      name: '珠海',
      src: '/images/places/zhuhai.jpg',
      alt: '珠海城市地标水粉插画：日月贝大剧院、港珠澳大桥与情侣路海风',
    },
  ] satisfies PlaceItem[],
  /** 顶部导航 */
  nav: [
    { label: '文章', href: '/posts' },
    { label: '项目', href: '/projects' },
  ] satisfies NavItem[],
  /** 首页简介下方的核心链接 */
  links: [
    { label: 'GitHub', href: 'https://github.com/ZhangDaZongWei', external: true },
    { label: 'X / Twitter', href: 'https://x.com/ZDZW222', external: true },
    { label: 'Email', href: 'mailto:15516562272@163.com', external: false },
  ] satisfies SocialLink[],
  /** 首页与项目页展示的代表项目 */
  projects: [] as ProjectItem[],
  /** 首页展示的最新文章条数 */
  homePostLimit: 5,
} as const;
