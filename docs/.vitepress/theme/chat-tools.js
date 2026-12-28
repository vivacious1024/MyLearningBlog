export async function chatWithTools({ url, messages, tools, signal, onData, onStatus, onActivity }) {
  const sources = new Map()
  let count = 0
  for (let round = 0; round < 4; round++) {
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ model: 'Qwen/Qwen3.5-4B', messages, temperature: 0.7, max_tokens: 1000, stream: true, ...(round < 3 && count < 4 ? { tools } : {}) })
    })
    if (!response.ok) throw new Error(`AI service returned HTTP ${response.status}`)
    if (!response.body || !response.headers.get('content-type')?.includes('text/event-stream')) throw new Error('AI service did not return an event stream')
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    const calls = new Map()
    let buffer = '', answer = '', finished = false
    while (!finished) {
      const { value, done } = await reader.read()
      if (done) break
      onActivity()
      buffer += decoder.decode(value, { stream: true })
      let boundary
      while ((boundary = buffer.search(/\r?\n\r?\n/)) !== -1) {
        const event = buffer.slice(0, boundary)
        const separator = buffer.slice(boundary).match(/^\r?\n\r?\n/)[0]
        buffer = buffer.slice(boundary + separator.length)
        const data = event.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).replace(/^ /, '')).join('\n')
        if (!data) continue
        if (data === '[DONE]') { finished = true; continue }
        const chunk = JSON.parse(data)
        if (chunk.error) throw new Error(chunk.error.message || 'API Error')
        const delta = chunk.choices?.[0]?.delta
        for (const part of delta?.tool_calls || []) {
          const call = calls.get(part.index) || { id: '', type: 'function', function: { name: '', arguments: '' } }
          if (part.id) call.id += part.id
          if (part.function?.name) call.function.name += part.function.name
          if (part.function?.arguments) call.function.arguments += part.function.arguments
          calls.set(part.index, call)
        }
        if (delta?.content) { answer += delta.content; onData(delta.content) }
      }
    }
    if (!finished) throw new Error('AI stream ended unexpectedly')
    const toolCalls = [...calls.entries()].sort((a, b) => a[0] - b[0]).map(([, call]) => call)
    if (!toolCalls.length) return [...sources.values()]
    messages.push({ role: 'assistant', content: answer || null, tool_calls: toolCalls })
    const search = await import('./site-search.js')
    for (const call of toolCalls) {
      let result
      try {
        const args = JSON.parse(call.function.arguments)
        count++
        if (count > 4) result = { error: '工具调用次数已达上限，请根据已有资料回答。' }
        else if (call.function.name === 'search_site' && typeof args.query === 'string') {
          onStatus('正在搜索博客…')
          result = search.searchSite(args.query.slice(0, 100))
          for (const item of result) {
            if (!sources.has(item.id)) sources.set(item.id, { ...item, kind: 'excerpt', content: item.excerpt, truncated: true })
          }
        } else if (call.function.name === 'read_section' && (typeof args.id === 'string' || Number.isSafeInteger(args.id))) {
          onStatus('正在阅读博客文章…')
          result = search.readSection(String(args.id)) || { error: '未找到该章节。' }
          if (result.url) sources.set(result.id, { ...result, kind: 'section' })
        } else result = { error: '未知工具或参数错误。' }
      } catch {
        result = { error: '工具参数无效。' }
      }
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) })
    }
    onStatus('正在整理资料…')
  }
  throw new Error('Tool call limit exceeded')
}
