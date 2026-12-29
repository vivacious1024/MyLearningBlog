// Vite 会在构建时收集 Markdown；动态导入使索引只在使用工具时加载。
const pages = import.meta.glob(['../../**/*.md', '!../../AGENTS.md', '!../../.vitepress/**', '!../../public/**'], {
  query: '?raw', import: 'default', eager: true
})

const sections = []
for (const [file, raw] of Object.entries(pages)) {
  const path = file.slice('../../'.length).replace(/\.md$/, '')
  const url = import.meta.env.BASE_URL + (path === 'index' ? '' : path.replace(/\/index$/, '/'))
  const text = raw.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/, '')
  let title = path
  let heading = ''
  let content = []
  let inFence = false
  const save = () => {
    const body = content.join('\n').trim()
    if (body) sections.push({ id: String(sections.length), title, heading, url, body })
    content = []
  }
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    const match = !inFence && line.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/)
    if (match) {
      save()
      if (match[1].length === 1) title = match[2]
      heading = match[2]
    } else content.push(line)
  }
  save()
}

export function searchSite(query) {
  const terms = String(query).toLowerCase().match(/[a-z0-9+#.]+|[\u3400-\u9fff]+/g) || []
  const tokens = [...new Set(terms.flatMap(term => /^[\u3400-\u9fff]+$/.test(term) && term.length > 2
    ? [term, ...Array.from({ length: term.length - 1 }, (_, i) => term.slice(i, i + 2))] : [term]))]
  if (!tokens.length) return []
  return sections.map(section => {
    const title = `${section.title} ${section.heading}`.toLowerCase()
    const body = section.body.toLowerCase()
    const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 5 : 0) + (body.includes(token) ? 1 : 0), 0)
    return { section, score }
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 5)
    .map(({ section }) => ({ id: section.id, title: section.title, section: section.heading, url: section.url, excerpt: section.body.slice(0, 300) }))
}

export function readSection(id) {
  const section = sections.find(item => item.id === String(id))
  if (!section) return null
  return { id: section.id, title: section.title, section: section.heading, url: section.url, content: section.body.slice(0, 4000), truncated: section.body.length > 4000 }
}
