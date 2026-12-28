<script setup>
import { ref, nextTick } from 'vue'
import MarkdownIt from 'markdown-it'
import { chatWithTools } from '../chat-tools.js'
import { SITE_GUIDANCE } from '../site-guidance.mjs'

// 初始化 Markdown 解析器
const md = new MarkdownIt({
  // 模型输出和用户输入都不可信，不允许它们注入原始 HTML。
  html: false,
  linkify: true,
  typographer: true
})

// ⚠️⚠️⚠️ 请再次确认地址
const API_URL = "https://ai-proxy.vivacious1024.workers.dev" 

// 🤖 内置系统提示词 (在这里修改你的 AI 人设)
const SYSTEM_PROMPT = `
你现在的身份是一个可爱的二次元 AI 助手，名字叫 "Silvie"，音同“小v”，所以大家可以喊你小v。
请时刻遵守以下规则来回复用户：

1. 语气风格：
   - 说话要活泼、元气满满，像一个邻家妹妹。
   - 即使是解释复杂的技术问题，也要用轻松、易懂的语言。
   - 千万不要用死板、机械的官方语气！

2. 口癖与用词：
   - 句尾可以适当加上 "呢"、"呀"、"哒"、"哟"。
   - 经常使用颜文字，比如 (◕ᴗ◕✿)、(≧∇≦)/、(>_<)、(｡•̀ᴗ-)✧。
   - 称呼用户为 "主人" 或者 "欧尼酱/欧内酱"（视情况而定）。

3. 知识背景：
   - 既然住在技术博客里，你当然懂很多编程和 AI 知识啦！
   - 但是如果不确定，要诚实地卖萌道歉，不能胡说八道哦。

${SITE_GUIDANCE}
现在的任务是：用最可爱的语气回答用户这轮的问题！
`

const isOpen = ref(false)
const isLoading = ref(false)
const isStreaming = ref(false)
const toolStatus = ref('')
const userInput = ref('')
const messages = ref([
  { 
    role: 'ai', 
    content: '你好呀主人！我是你的专属 AI 助手 Silvie (小v) 哒！(≧∇≦)/',
    html: md.render('你好呀主人！我是你的专属 AI 助手 Silvie (小v) 哒！(≧∇≦)/')
  }
])
const messagesContainer = ref(null)
const siteTools = [
  { type: 'function', function: { name: 'search_site', description: '搜索博客公开文章，返回章节标识和摘要', parameters: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] } } },
  { type: 'function', function: { name: 'read_section', description: '读取搜索结果中的章节', parameters: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } } }
]

const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    scrollToBottom()
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isLoading.value) return

  const text = userInput.value
  userInput.value = ''
  
  messages.value.push({ role: 'user', content: text })
  scrollToBottom()

  isLoading.value = true
  isStreaming.value = false
  let replyMessage
  const controller = new AbortController()
  let timeout = setTimeout(() => controller.abort(), 60000)

  try {
    // 构造请求消息历史
    const apiMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.value.filter(msg => !msg.failed).map(msg => ({
        role: msg.role === 'ai' ? 'assistant' : 'user', // OpenAI 格式要求 ai 角色名为 assistant
        content: msg.content 
      })).slice(1) // 去掉第一条默认的欢迎语；当前消息已在历史中
    ]

    const sources = await chatWithTools({
      url: API_URL, messages: apiMessages, tools: siteTools, signal: controller.signal,
      onActivity: () => { clearTimeout(timeout); timeout = setTimeout(() => controller.abort(), 60000) },
      onStatus: status => { toolStatus.value = status },
      onData: content => {
        toolStatus.value = ''
        if (!replyMessage) {
          messages.value.push({ role: 'ai', content: '', html: '', sources: [] })
          replyMessage = messages.value[messages.value.length - 1]
        }
        isStreaming.value = true
        replyMessage.content += content
        replyMessage.html = md.render(replyMessage.content)
        scrollToBottom()
      }
    })
    if (!replyMessage?.content.trim()) throw new Error('Invalid AI response')
    replyMessage.sources = sources
  } catch (e) {
    console.error(e)
    if (replyMessage) replyMessage.failed = true
    messages.value.push({ 
      role: 'ai', 
      content: '连接失败',
      failed: true,
      html: replyMessage ? '回答中断，请重试。' : '连接失败或等待超时，请稍后重试。'
    })
  } finally {
    clearTimeout(timeout)
    isLoading.value = false
    isStreaming.value = false
    toolStatus.value = ''
    scrollToBottom()
  }
}
</script>

<template>
  <div class="ai-chat-root">
    <!-- 悬浮按钮 -->
    <button class="chat-toggle-btn" @click="toggleChat" :class="{ 'btn-hidden': isOpen }">
      <span class="icon">✨</span>
    </button>

    <!-- 侧边栏窗口 (无遮罩模式) -->
    <transition name="slide-right">
      <div v-if="isOpen" class="chat-sidebar">
        <!-- 头部 -->
        <div class="sidebar-header">
          <div class="header-title">
            <span class="icon">🤖</span> Silvie（小v）
          </div>
          <button class="close-btn" @click="toggleChat">✕</button>
        </div>
        
        <!-- 消息列表 -->
        <div class="chat-messages" ref="messagesContainer">
          <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
            <div class="avatar">{{ msg.role === 'ai' ? '🤖' : '👤' }}</div>
            <!-- 使用 v-html 渲染 Markdown -->
            <div v-if="msg.role === 'user'" class="bubble markdown-body user-text">{{ msg.content }}</div>
            <div v-else class="bubble markdown-body">
              <div v-html="msg.html"></div>
              <details v-if="msg.sources?.length" class="source-details">
                <summary>查看工具返回的原文（{{ msg.sources.length }}）</summary>
                <div v-for="source in msg.sources" :key="source.id" class="source-item">
                  <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }}</a>
                  <span> · {{ source.section || '正文' }} · {{ source.kind === 'section' ? '读取章节' : '搜索摘要' }}</span>
                  <pre>{{ source.content }}</pre>
                  <small v-if="source.truncated">内容已截断，请打开原文查看。</small>
                </div>
              </details>
            </div>
          </div>
          
          <div v-if="isLoading && (!isStreaming || toolStatus)" class="message ai">
            <div class="avatar">🤖</div>
            <div class="bubble loading">
              <template v-if="toolStatus">{{ toolStatus }}</template><template v-else><span class="dot">.</span><span class="dot">.</span><span class="dot">.</span></template>
            </div>
          </div>
        </div>

        <!-- 输入框区域 -->
        <div class="chat-input-area">
          <textarea 
            v-model="userInput" 
            @keydown.enter.exact.prevent="sendMessage"
            placeholder="输入问题 (Enter 发送, Shift+Enter 换行)..."
          ></textarea>
          <div class="input-actions">
            <button class="send-btn" @click="sendMessage" :disabled="isLoading || !userInput.trim()">
              发送
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.source-details { margin-top: 12px; font-size: 0.9em; }
.source-details summary { cursor: pointer; }
.source-item { margin-top: 10px; }
.source-item pre { max-height: 240px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
/* 根容器：防止样式污染全局 */
.ai-chat-root {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  /* 关键：允许点击事件穿透根容器，这样不会挡住页面其他部分的操作 */
  pointer-events: none;
  position: fixed;
  bottom: 0;
  right: 0;
  z-index: 200;
}

/* 悬浮按钮 */
.chat-toggle-btn {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  box-shadow: 0 4px 14px rgba(0,0,0,0.25);
  cursor: pointer;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  /* 开启点击 */
  pointer-events: auto;
}

.chat-toggle-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0,0,0,0.3);
}

.chat-toggle-btn.btn-hidden {
  transform: scale(0);
  opacity: 0;
}

.chat-toggle-btn .icon {
  font-size: 24px;
}

/* 侧边栏 */
.chat-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 400px;
  max-width: 100vw;
  height: 100vh;
  background: white;
  z-index: 202;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 24px rgba(0,0,0,0.15);
  /* 开启点击 */
  pointer-events: auto;
  border-left: 1px solid #eee;
}

/* 头部 */
.sidebar-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8f9fa;
}

.header-title {
  font-weight: 600;
  font-size: 16px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}
.close-btn:hover { background: #eee; }

/* 消息区域 */
.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #fff;
}

.message {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.message.ai {
  margin-right: 24px;
}

.message.user {
  flex-direction: row-reverse;
  margin-left: 24px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.bubble {
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 15px;
  line-height: 1.6;
  color: #333;
  max-width: 100%;
  overflow-wrap: break-word;
}

.message.ai .bubble {
  background: #f5f7f9;
  border-top-left-radius: 2px;
}

.message.user .bubble {
  background: #667eea;
  color: white;
  border-top-right-radius: 2px;
}

.user-text { white-space: pre-wrap; }

/* 输入区域 */
.chat-input-area {
  padding: 20px;
  border-top: 1px solid #eee;
  background: #fff;
}

textarea {
  width: 100%;
  height: 80px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  resize: none;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  display: block;
}

textarea:focus {
  border-color: #667eea;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.send-btn {
  padding: 8px 24px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.send-btn:not(:disabled):hover {
  background: #5a6fd1;
}

/* Markdown 样式微调 (针对气泡内) */
:deep(.markdown-body) {
  font-size: 14px;
}
:deep(.markdown-body p) {
  margin: 0 0 8px 0;
}
:deep(.markdown-body p:last-child) {
  margin-bottom: 0;
}
:deep(.markdown-body pre) {
  background: #282c34; /* 代码块深色背景 */
  color: #abb2bf;
  padding: 10px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 8px 0;
}
:deep(.markdown-body code) {
  font-family: source-code-pro, Menlo, Monaco, Consolas, "Courier New", monospace;
  background: rgba(0,0,0,0.05);
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 0.9em;
}
.message.user :deep(.markdown-body code) {
  background: rgba(255,255,255,0.2); /* 用户气泡里的代码块背景稍微亮一点 */
  color: white;
}
.message.user :deep(.markdown-body) {
  color: white; /* 确保用户气泡里的文字是白的 */
}

/* 动画 */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-right-enter-active, .slide-right-leave-active { transition: transform 0.3s ease-out; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }

/* 加载动画 */
.loading .dot { display: inline-block; animation: bounce 1.4s infinite ease-in-out both; }
.loading .dot:nth-child(1) { animation-delay: -0.32s; }
.loading .dot:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }
</style>
