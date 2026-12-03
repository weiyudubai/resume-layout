#!/usr/bin/env node
/**
 * 页签顺序、「正式」模板紧凑度，以及另外三套模板的替换校验。
 * 起因：用户反馈抬头留白太多、要把常用的一套放第一个；随后要求另外三套按两张 YC 风格参考重做且保留照片，
 * 再后来要求去掉正式模板姓名上方的小金线、学术模板去掉中文序号和多余分界线，页签名统一成两字。
 * 最新要求：紧凑模板底纹从每段职位标题撤掉，只垫在「个人简介」正文一节，其余模块素净。
 * 页签名统一成两字：正式 / 简约 / 紧凑 / 学术（内部 id 不变，旧存档仍可恢复）。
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
const markdown = read('src/markdown.tsx')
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

const themeBlock = (src, id) => {
  const start = src.indexOf(`${id}: {`)
  assert.ok(start >= 0, `themes.ts 里找不到 ${id}`)
  return src.slice(start, src.indexOf('\n  },', start))
}

check('四套页签统一两字命名，正式是第一个，序号跟着数组走', () => {
  const block = types.match(/export const THEMES[\s\S]*?\n\]/)
  assert.ok(block, 'types.ts 里找不到 THEMES 数组')
  const ids = [...block[0].matchAll(/id:\s*'(\w+)'/g)].map((m) => m[1])
  assert.deepEqual(ids, ['business', 'minimal', 'tech', 'academic'])
  const labels = [...block[0].matchAll(/label:\s*'([^']+)'/g)].map((m) => m[1])
  assert.deepEqual(labels, ['正式', '简约', '紧凑', '学术'])
})

check('正式抬头收紧，且姓名上方的小金线已去掉', () => {
  assert.ok(preview.includes('mb-4 pb-3 flex items-center justify-between gap-4'))
  assert.ok(preview.includes('text-[calc(32px*var(--fs,1))] font-bold mb-1.5'))
  assert.ok(preview.includes('w-[calc(112px*var(--photo,1))] h-[calc(140px*var(--photo,1))]'))
  assert.ok(!preview.includes('w-9 h-px bg-gold-ink mb-2'), '正式模板姓名上方的小金线还在')
})

check('正式章节标题间距收紧，旧的大间距没有残留', () => {
  assert.ok(themes.includes('mt-5 mb-3 pb-2 border-b border-rule-strong'))
  assert.ok(!themes.includes('mt-8 mb-4 pb-2.5 border-b border-rule-strong'))
})

check('简约（原极简）：姓名在左、联系方式竖排在右、保留照片', () => {
  assert.match(preview, /theme === 'minimal'[\s\S]*?flex flex-col items-end gap-0\.5/)
  assert.ok(preview.includes('w-[calc(68px*var(--photo,1))] h-[calc(86px*var(--photo,1))]'))
  assert.ok(themes.includes('p-[calc(40px*var(--pad,1))] font-serif text-ink [&_strong]:text-biz-navy'))
  assert.ok(!themes.includes('p-[calc(48px*var(--pad,1))] font-serif text-ink'), '旧的极简正文边距还在')
})

check('紧凑（原互联网）：居中姓名 + 古金短线章节名 + 照片；职位条不带底纹，底纹只垫个人简介', () => {
  assert.match(preview, /theme === 'tech'[\s\S]*?flex items-center justify-between gap-4[\s\S]*?text-center min-w-0/)
  assert.ok(preview.includes('w-[calc(88px*var(--photo,1))] h-[calc(88px*var(--photo,1))]'))
  assert.ok(themes.includes('text-biz-navy flex items-center gap-2 before:content-[""] before:w-4 before:h-px before:bg-gold-ink'), '章节名不要方框，改成古金短线领起')
  assert.ok(!themes.includes('border-biz-navy/40 px-2 py-1'), '旧的章节名方框还在')
  assert.ok(!themes.includes('bg-[#f7f4ec] px-2 py-1 mt-2 mb-0.5'), '职位标题底纹还没撤掉')
  assert.ok(!themes.includes('bg-[#eef1f6]'), '旧的冷蓝灰底纹还在')
  assert.ok(themes.includes('summary:') && themes.includes('bg-[#f7f4ec] px-2 py-1.5 border-l-2 border-gold-ink'), '个人简介底纹样式没加上')
  assert.ok(!preview.includes('socialAbbr'), '旧的 TEL/MAIL 字段表残留')
})

check('渲染器按章节给底纹：只有「个人简介」正文垫底纹，其余模块素净', () => {
  assert.ok(markdown.includes('currentSection = text'), '二级标题没记录当前章节')
  assert.ok(/currentSection = text[\s\S]*?isSummary/.test(markdown), '没按章节判断底纹')
  assert.ok(markdown.includes('/简介|介绍|summary|profile/i.test(currentSection)'), '个人简介识别规则变了')
  assert.ok(markdown.includes('isSummary && t.summary ? t.summary : t.p'), '底纹没只作用在简介正文')
})

check('学术（原学术经典）：居中题名页保留，去掉中文序号与两处多余分界线', () => {
  assert.ok(preview.includes('w-[calc(80px*var(--photo,1))] h-[calc(104px*var(--photo,1))]'))
  assert.ok(themes.includes('p-[calc(40px*var(--pad,1))] serif-digits text-ink'))
  assert.ok(!themes.includes('p-[calc(48px*var(--pad,1))] serif-digits text-ink'), '旧的学术正文边距还在')
  assert.ok(!/numbered:\s*true/.test(themeBlock(themes, 'academic')), '学术模板还在显示一二三序号')
  const academicPreview = preview.slice(preview.indexOf('// 学术：'))
  assert.ok(academicPreview.includes('<div className="mb-3">'), '学术抬头不该再有底部分界线')
  assert.ok(!academicPreview.includes('w-8 h-px bg-gold-ink mx-auto mb-1.5'), '姓名上方的小金线还在')
})

check('三套新模板都给加粗公司名上了深蓝，且旧的大字号样式没有残留', () => {
  assert.equal(themes.split('[&_strong]:text-biz-navy').length - 1, 3)
  assert.ok(!themes.includes('leading-[calc(1.9*var(--lh,1))]'))
  assert.ok(!themes.includes('leading-[calc(1.78*var(--lh,1))]'))
})

check('单文件版（用户双击的那个 HTML）已重新构建，带上四套新页签名', () => {
  for (const label of ['正式', '简约', '紧凑', '学术']) {
    assert.ok(standalone.includes(label), `单文件版里找不到「${label}」页签，需重新跑 inline_build.py`)
  }
  assert.ok(standalone.includes('w-[calc(68px*var(--photo,1))] h-[calc(86px*var(--photo,1))]'))
})

check('页签仍按数组顺序渲染罗马数字 I/II/III/IV', () => {
  const header = read('src/components/Header.tsx')
  assert.match(header, /\{ROMAN\[i\] \?\? t\.id\}/)
})

console.log(`\n模板顺序与四套模板样式 ${passed} 项全部通过`)
