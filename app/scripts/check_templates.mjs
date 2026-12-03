#!/usr/bin/env node
/**
 * 页签顺序、商务正式紧凑度，以及另外三套模板的替换校验。
 * 起因：用户反馈商务正式抬头留白太多、要放第一个；随后要求另外三套按两张 YC 风格参考重做，且必须保留照片。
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
  const labels = [...block[0].matchAll(/label:\s*'([^']+)'/g)].map((m) => m[1])
  assert.deepEqual(labels, ['商务正式', '清爽版', '密集版', '学术版'])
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

check('清爽版（原极简）：姓名在左、联系方式竖排在右、保留照片', () => {
  assert.match(preview, /theme === 'minimal'[\s\S]*?flex flex-col items-end gap-0\.5/)
  assert.ok(preview.includes('w-[calc(68px*var(--photo,1))] h-[calc(86px*var(--photo,1))]'))
  assert.ok(themes.includes("p-[calc(40px*var(--pad,1))] font-serif text-ink [&_strong]:text-biz-navy"))
  assert.ok(!themes.includes('p-[calc(48px*var(--pad,1))] font-serif text-ink'), '旧的极简正文边距还在')
})

check('密集版（原互联网）：居中姓名 + 细框章节名 + 浅底纹职位条 + 照片', () => {
  assert.match(preview, /theme === 'tech'[\s\S]*?flex items-center justify-between gap-4[\s\S]*?text-center min-w-0/)
  assert.ok(preview.includes('w-[calc(88px*var(--photo,1))] h-[calc(88px*var(--photo,1))]'))
  assert.ok(themes.includes('text-biz-navy border border-biz-navy/40 px-2 py-1'))
  assert.ok(themes.includes('bg-[#eef1f6] px-2 py-1 mt-2 mb-0.5'))
  assert.ok(!preview.includes('socialAbbr'), '旧的 TEL/MAIL 字段表残留')
})

check('学术版（原学术经典）：居中题名页保留，照片与留白已收紧', () => {
  assert.ok(preview.includes('w-[calc(80px*var(--photo,1))] h-[calc(104px*var(--photo,1))]'))
  assert.ok(themes.includes('p-[calc(40px*var(--pad,1))] serif-digits text-ink'))
  assert.ok(!themes.includes('p-[calc(48px*var(--pad,1))] serif-digits text-ink'), '旧的学术正文边距还在')
})

check('三套新模板都给加粗公司名上了深蓝，且旧的大字号样式没有残留', () => {
  assert.equal(themes.split('[&_strong]:text-biz-navy').length - 1, 3)
  assert.ok(!themes.includes('leading-[calc(1.9*var(--lh,1))]'))
  assert.ok(!themes.includes('leading-[calc(1.78*var(--lh,1))]'))
})

check('单文件版（用户双击的那个 HTML）已重新构建，带上三套新模板', () => {
  for (const label of ['商务正式', '清爽版', '密集版', '学术版']) {
    assert.ok(standalone.includes(label), `单文件版里找不到「${label}」页签，需重新跑 inline_build.py`)
  }
  assert.ok(standalone.includes('w-[calc(68px*var(--photo,1))] h-[calc(86px*var(--photo,1))]'))
})

check('页签仍按数组顺序渲染罗马数字 I/II/III/IV', () => {
  const header = read('src/components/Header.tsx')
  assert.match(header, /\{ROMAN\[i\] \?\? t\.id\}/)
})

console.log(`\n模板顺序与四套模板样式 ${passed} 项全部通过`)
