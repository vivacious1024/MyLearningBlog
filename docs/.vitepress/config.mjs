import { defineConfig } from 'vitepress'
import mathjax3 from 'markdown-it-mathjax3'
import { rmSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  srcExclude: ['AGENTS.md'],
  // Tina 后台保留给本地使用，生产构建不发布后台文件。
  buildEnd: ({ outDir }) => {
    rmSync(join(outDir, 'admin'), { recursive: true, force: true })
  },
  markdown: {
    config: (md) => {
      md.use(mathjax3)
    }
  },
  title: "我的学习笔记",
  description: "记录学习与成长的技术博客",
  base: '/MyLearningBlog/',
  head: [
    ['script', { async: '', src: '//busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js' }]
  ],
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '笔记', link: '/notes/web/vitepress-intro' },
      { text: '其他网址', link: '/notes/websites' },
      { text: '随想', link: '/notes/thoughts/' }
    ],

    sidebar: {
      // 统一的【学习笔记】侧边栏
      '/notes/': [
        {
          text: '🎓 考研复试上机',
          collapsed: false,
          items: [
            { text: '备考前言与计划', link: '/notes/gee/前言' },
            { text: 'Day 01：C++ 输入输出与 vector', link: '/notes/gee/day01-cpp-io-vector' },
            { text: 'Day 02：C++ string 与字符串处理', link: '/notes/gee/day02-cpp-string' },
            { text: 'Day 03：函数、引用、pair 与 struct', link: '/notes/gee/day03-cpp-functions-pair-struct' },
            { text: 'Day 04：sort 与 Lambda', link: '/notes/gee/day04-cpp-sort-lambda' },
            { text: 'Day 05：枚举、位运算与模拟', link: '/notes/gee/day05-cpp-enumeration-bit-simulation' },
            { text: 'Day 06：二维数组与矩阵遍历', link: '/notes/gee/day06-cpp-matrix-traversal' },
            { text: 'Day 07：map 与 unordered_map', link: '/notes/gee/day07-cpp-map-unordered-map' },
            { text: 'Day 08：set、unordered_set 与 multiset', link: '/notes/gee/day08-cpp-set-unordered-set-multiset' },
            { text: 'Day 09：数学、最大公约数与模拟', link: '/notes/gee/day09-cpp-math-gcd-lcm-simulation' },
            { text: 'Day 10：第一阶段复习与模拟', link: '/notes/gee/day10-cpp-stage1-review-mock' },
            { text: 'Day 11：哈希算法与应用', link: '/notes/gee/day11-cpp-hash-algorithms' },
            { text: 'Day 12：双指针基础', link: '/notes/gee/day12-cpp-two-pointers-1' }
          ]
        },
        {
          text: '🧮 算法',
          collapsed: false,
          items: [
            { text: '260108：最大方阵和', link: '/notes/algorithm/260108-maximum-matrix-sum' },
            { text: '260120：构造最小位运算数组', link: '/notes/algorithm/260120-Constructing_a_Bitwise_Operation_Array' },
            { text: '260123：移除最小数对使数组有序', link: '/notes/algorithm/260123' },
            { text: '260128：带传送的最小路径成本', link: '/notes/algorithm/260128' },
            { text: 'LeetCode 672：灯泡开关Ⅱ', link: '/notes/algorithm/leetcode-0672' },
            { text: 'LeetCode 56：合并区间', link: '/notes/algorithm/leetcode-0056' },
            { text: 'LeetCode 136：只出现一次的数字', link: '/notes/algorithm/leetcode-0136' }
          ]
        },
        {
          text: '💻 C++ 学习笔记',
          collapsed: false,
          items: [
            { text: 'STL 全解：数据结构与接口', link: '/notes/cpp/stl_comprehensive' }
          ]
        },
        {
          text: '📚 全栈建站指南',
          collapsed: false,
          items: [
            {
              text: '🌱 基础篇：入门与设计',
              collapsed: false,
              items: [
                { text: '1. VitePress 简介', link: '/notes/web/vitepress-intro' },
                { text: '2. 快速开始：从零搭建', link: '/notes/web/vitepress-setup-guide' },
                { text: '3. 核心概念：路由与结构', link: '/notes/web/structure-and-routing' },
                { text: '4. 外观定制：UI 主题', link: '/notes/web/ui-customization' },
              ]
            },
            {
              text: '✍️ 内容篇：CMS与管理',
              collapsed: true,
              items: [
                { text: '1. 概念：CMS 原理解析', link: '/notes/web/cms-introduction' },
                { text: '2. 对比：纯代码 vs 可视化', link: '/notes/web/wysiwyg-vs-code' },
                { text: '3. 实战：集成 TinaCMS', link: '/notes/web/tinacms-setup' },
                { text: '4. 进阶：Tina 配置详解', link: '/notes/web/tinacms-config-guide' },
              ]
            },
            {
              text: '🧩 功能篇：交互与增强',
              collapsed: true,
              items: [
                { text: '1. 评论系统：方案选型', link: '/notes/web/comment-system-guide' },
                { text: '2. 评论系统：接入 Waline', link: '/notes/web/waline-setup-guide' },
                { text: '3. AI 对话：后端安全接入', link: '/notes/web/ai-api-security.md' },
              ]
            },
            {
              text: '🚀 部署篇：上线与运维',
              collapsed: true,
              items: [
                { text: '1. 机制：更新与部署工作流', link: '/notes/web/static-site-workflow' },
                { text: '2. 实战：发布到 GitHub Pages', link: '/notes/web/github-pages-deploy' },
                { text: '3. 进阶：域名购买与绑定', link: '/notes/web/domain-purchase-guide.md' },
                { text: '4. 迁移：搬家到 Cloudflare Pages', link: '/notes/web/cloudflare-pages-hosting.md' },
                { text: '5. 探索：Cloudflare Workers 入门', link: '/notes/web/cloudflare-workers-guide' },
              ]
            },
            {
              text: '🔧 附录：工具与安全',
              collapsed: true,
              items: [
                { text: 'Git 代理设置指南', link: '/notes/web/git-proxy-guide' },
                { text: 'GitHub 仓库安全分析', link: '/notes/web/github-security-guide' },
              ]
            }
          ]
        },
        {
          text: '🐍 Python 学习笔记',
          collapsed: false,
          items: [
            { text: '1. 基础语法', link: '/notes/python/basics' },
            { text: '2. 面向对象', link: '/notes/python/oop' }
          ]
        },
        {
          text: '🧭 Agent 开发学习笔记',
          collapsed: false,
          items: [
            { text: '第 1 章：认识智能体', link: '/notes/helloAgents/chapter01-agent-basics' },
            { text: '第 2 章：工具与执行', link: '/notes/helloAgents/chapter02-tools-and-execution' },
            { text: '第 3 章：理解上下文', link: '/notes/helloAgents/chapter03-context' },
            { text: '第 4 章：知识与记忆', link: '/notes/helloAgents/chapter04-knowledge-and-memory' },
            { text: '第 5 章：智能体记忆', link: '/notes/helloAgents/chapter05-agent-memory' },
            { text: '第 6 章：多智能体协作', link: '/notes/helloAgents/chapter06-multi-agent-collaboration' },
            { text: '第 7 章：自进化智能体', link: '/notes/helloAgents/chapter07-self-evolving-agents' },
            { text: '第 8 章：Agentic RL', link: '/notes/helloAgents/chapter08-agentic-rl' }
          ]
        },
        {
          text: '🤖 LLM 学习笔记',
          collapsed: false,
          items: [
            { text: '1. HappyLLM打卡1：NLP的基本概念', link: '/notes/llm/happy1.md' },
            { text: '2. HappyLLM打卡2：注意力机制', link: '/notes/llm/happy2.md' },
            { text: '3. HappyLLM打卡3：编码器与解码器', link: '/notes/llm/happy3.md' },
            { text: '4. LangChain 学习笔记', link: '/notes/llm/langchain-intro.md' }
          ]
        },
        {
          text: '📈 金融与量化交易',
          collapsed: false,
          items: [
            { text: '1. 金融市场基础', link: '/notes/quant/01.finance-basics' },
            { text: '2. 量化交易入门', link: '/notes/quant/02.quantitative-trading' },
            { text: '3. 高频交易详解', link: '/notes/quant/03.high-frequency-trading' },
            { text: '4. 技术指标：MACD与RSI', link: '/notes/quant/04.technical-indicators' },
            { text: '5. 量化交易模型发展1', link: '/notes/quant/05.quant-models' },
            { text: '6. 量化交易模型发展2', link: '/notes/quant/06.fin-llm' },
            { text: '7. 量化交易模型发展3', link: '/notes/quant/07.multi-agent-trading' }
          ]
        },
        {
          text: '📝 小笔记',
          collapsed: false,
          items: [
            { text: '1. “抽象”与“接口”', link: '/notes/tips/abstract-and-interfaces' },
            { text: '2. Android结合数据库', link: '/notes/tips/android-database-binding' },
            { text: '3. gemini每次更新设置代理端口', link: '/notes/tips/gemini-proxy-settings' },
            { text: '4. java自带打包指令', link: '/notes/tips/java-packaging-command' },
            { text: '5. linux', link: '/notes/tips/linux-commands' },
            { text: '6. markdown常用语法', link: '/notes/tips/markdown-syntax' },
            { text: '7. npm install', link: '/notes/tips/npm-install' },
            { text: '8. vi编辑器', link: '/notes/tips/vi-editor' },
            { text: '9. word快捷键', link: '/notes/tips/word-shortcuts' },
            { text: '10. ollama', link: '/notes/tips/ollama-guide' },
            { text: '11. 应用缓存', link: '/notes/tips/app-cache' },
            { text: '12. 学习妙妙小工具', link: '/notes/tips/academic-tools' },
            { text: '13. 安装deb文件', link: '/notes/tips/install-deb-file' },
            { text: '14. 手机快捷键', link: '/notes/tips/mobile-shortcuts' },
            { text: '15. 输入文本框的使用', link: '/notes/tips/input-textbox-usage' },
            { text: '16. 电脑快捷键', link: '/notes/tips/computer-shortcuts' },
          ]
        },
        {
          text: 'ℹ️ 关于',
          collapsed: true,
          items: [
            { text: '关于本站', link: '/notes/introduction' },
            { text: '关于我', link: '/notes/about' }
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/vivacious1024' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024-present | <span id="busuanzi_container_site_pv" style="display:none">总访问量 <span id="busuanzi_value_site_pv"></span> 次</span>'
    }
  }
})
