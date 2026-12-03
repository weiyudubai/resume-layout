#!/usr/bin/env node
/**
 * 模板顺序 + 商务正式抬头紧凑度校验。
 * 起因：用户反馈商务正式抬头留白太多、一页纸写不了几行，且想把它放到第一个页签。
 * 跑法：cd app && npm test
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, root), 'utf8')

const types = read('src/types.ts')
const preview = read('src/components/ResumePreview.tsx')
const themes = read('src/themes.ts')
const standalone = read('../简历排版助手.html')

let passed = 0
const check = (name, fn) => {
  try {
    fn()
    passed += 1
    console.log(`  ✓ ${name}`)
  } catch (e) {
    console.error(`  ✗ ${name}`)
    throw e
  }
}

check('商务正式是第一个页签，页数序号跟着数组顺序走', () => {
  const block = types.match(/export const THEMES[\s\S]*?\n\]/)
  assert.ok(block, 'types.ts 里找不到 THEMES 数组')
  const ids = [...block[0].matchAll(/id:\s*'(\w+)'/g)].map((m) => m[1])
  assert.deepEqual(ids, ['business', 'minimal', 'tech', 'academic'])
})

check('商务正式抬头收紧：外边距、姓名号、照片尺寸都已压缩', () => {
  assert.ok(preview.includes('mb-4 pb-3 flex items-center justify-between gap-4'))
  assert.ok(preview.includes('text-[calc(32px*var(--fs,1))] font-bold mb-1.5'))
  assert.ok(preview.includes('w-[calc(112px*var(--photo,1))] h-[calc(140px*var(--photo,1))]'))
})

check('商务正式章节标题间距收紧，旧的大间距没有残留', () => {
  assert.ok(themes.includes('mt-5 mb-3 pb-2 border-b border-rule-strong'))
  assert.ok(!themes.includes('mt-8 mb-4 pb-2.5 border-b border-rule-strong'))
})

check('单文件版（用户双击的那个 HTML）已重新构建，带上新的紧凑样式', () => {
  assert.ok(
    standalone.includes('mb-4 pb-3 flex items-center justify-between gap-4'),
    '简历排版助手.html 里没有新抬头样式，需重新跑 inline_build.py',
  )
  assert.ok(standalone.includes('商务正式'), '单文件版里找不到商务正式页签')
})

check('页签仍按数组顺序渲染罗马数字 I/II/III/IV', () => {
  const header = read('src/components/Header.tsx')
  assert.match(header, /\{ROMAN\[i\] \?\? t\.id\}/)
})

console.log(`\n模板顺序与商务紧凑度 ${passed} 项全部通过`)
