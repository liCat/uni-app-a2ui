import { defineConfig } from 'vitepress'

const base = process.env.DOCS_BASE || '/'

const zhSidebar = [
  {
    text: '指南',
    items: [
      { text: '文档总览', link: '/README' },
      { text: '快速开始', link: '/11-quickstart' },
      { text: '实施进展', link: '/10-implementation-status' },
      { text: 'Theme Token 主题系统', link: '/12-theme-tokens' },
      { text: '验证报告', link: '/13-verification-report' }
    ]
  },
  {
    text: '调研与规划（基线）',
    collapsed: true,
    items: [
      { text: '01 A2UI 协议调研', link: '/01-a2ui-protocol-study' },
      { text: '02 uni-app 平台调研', link: '/02-uniapp-platform-study' },
      { text: '03 技术架构设计', link: '/03-architecture-design' },
      { text: '04 Catalog 组件矩阵', link: '/04-component-catalog-matrix' },
      { text: '05 开发路线图', link: '/05-development-roadmap' },
      { text: '06 质量与发布运营', link: '/06-quality-release-operations' },
      { text: '07 实施待办清单', link: '/07-implementation-backlog' },
      { text: '08 npm 分发方案', link: '/08-npm-distribution-plan' },
      { text: '09 支付宝小程序专项', link: '/09-alipay-mini-program-plan' }
    ]
  },
  {
    text: 'English',
    items: [
      { text: 'Documentation Index', link: '/en/README' },
      { text: 'Quickstart', link: '/en/11-quickstart' },
      { text: 'Implementation Status', link: '/en/10-implementation-status' },
      { text: 'Theme Tokens', link: '/en/12-theme-tokens' },
      { text: 'Verification Report', link: '/en/13-verification-report' },
      { text: 'Planning Overview', link: '/en/planning-overview' }
    ]
  }
]

const enSidebar = [
  {
    text: 'Guide',
    items: [
      { text: 'Documentation Index', link: '/en/README' },
      { text: 'Quickstart', link: '/en/11-quickstart' },
      { text: 'Implementation Status', link: '/en/10-implementation-status' },
      { text: 'Theme Tokens', link: '/en/12-theme-tokens' },
      { text: 'Verification Report', link: '/en/13-verification-report' },
      { text: 'Planning Overview', link: '/en/planning-overview' }
    ]
  },
  {
    text: '中文文档',
    items: [
      { text: '文档总览', link: '/README' },
      { text: '快速开始', link: '/11-quickstart' }
    ]
  }
]

export default defineConfig({
  base,
  title: 'uni-app-a2ui',
  description: 'A themeable A2UI v1.0 renderer and component library for uni-app (Vue 3)',
  lang: 'zh-CN',
  lastUpdated: true,
  ignoreDeadLinks: true,
  head: [['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }]],
  themeConfig: {
    nav: [
      { text: '指南', link: '/11-quickstart' },
      { text: '文档', link: '/README' },
      { text: '验证', link: '/13-verification-report' },
      { text: 'English', link: '/en/README' },
      { text: 'GitHub', link: 'https://github.com/liCat/uni-app-a2ui' }
    ],
    sidebar: {
      '/en/': enSidebar,
      '/': zhSidebar
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/liCat/uni-app-a2ui' }],
    search: { provider: 'local' },
    outline: { level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 uni-app-a2ui contributors'
    }
  }
})
