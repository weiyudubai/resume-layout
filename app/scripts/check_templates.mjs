#!/usr/bin/env node
/**
 * 页签顺序、「正式」模板紧凑度，以及另外两套模板的替换校验。
 * 起因：用户反馈抬头留白太多、要把常用的一套放第一个；随后要求另外三套按两张 YC 风格参考重做且保留照片，
 * 再后来要求去掉正式模板姓名上方的小金线、学术模板去掉中文序号和多余分界线，页签名统一成两字。
 * 之后紧凑模板保留逐段底纹 + 放大模块标题加下横线；「简约」按用户要求删除，剩三套改名 正式 / 精炼 / 典雅。
 * 拆除简约后：姓名在左那套的代码不该再出现；旧存档里 theme=minimal 由 App/versions 回退到正式。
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

const themeBlock = (src, id) => {
  const start = src.indexOf(`${id}: {`)
  assert.ok(start >= 0, `themes.ts 里找不到 ${id}`)
  return src.slice(start, src.indexOf('\n  },', start))
}

check('三套页签统一两字命名，正式是第一个，序号跟着数组走', () => {
  const block = types.match(/export const THEMES[\s\S]*?\n\]/)
  assert.ok(block, 'types.ts 里找不到 THEMES 数组')
  const ids = [...block[0].matchAll(/id:\s*'(\w+)'/g)].map((m) => m[1])
  assert.deepEqual(ids, ['business', 'tech', 'academic'])
  const labels = [...block[0].matchAll(/label:\s*'([^']+)'/g)].map((m) => m[1])
  assert.deepEqual(labels, ['正式', '精炼', '典雅'])
})

check('简约（minimal）已彻底删除：类型、页签、抬头代码都不再出现', () => {
  assert.ok(!/export type ThemeId[^\n]*'minimal'/.test(types), 'ThemeId 还有 minimal')
  assert.ok(!types.includes("{ id: 'minimal'"), 'THEMES 还有 minimal 页签')
  assert.ok(!themes.includes('  minimal: {'), 'MD_THEMES 还有 minimal 主题')
  assert.ok(!preview.includes("theme === 'minimal'"), 'ResumePreview 还有 minimal 抬头分支')
  assert.ok(!standalone.includes('简约'), '单文件版仍有「简约」页签，需重新构建')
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

check('正式章节前的金色短横用 border 而非 background（打印不丢）', () => {
  const biz = themeBlock(themes, 'business')
  assert.ok(biz.includes('before:w-9 before:border-t before:border-gold-ink'), '短横应是 border 边框，打印才不会被省墨模式吃掉')
  assert.ok(!/before:w-9 before:h-px before:bg-gold-ink/.test(biz), '短的伪元素背景色横杠还在，打印会变白')
})

check('精炼（原互联网）：居中姓名 + 放大带下横线的模块标题 + 暖米色职位条 + 照片原比例', () => {
  assert.match(preview, /theme === 'tech'[\s\S]*?flex items-center justify-between gap-4[\s\S]*?text-center min-w-0/)
  assert.ok(preview.includes('w-[calc(88px*var(--photo,1))] h-auto object-contain'), '紧凑照片要按原比例显示，不再强制裁成正方形')
  assert.ok(!preview.includes('w-[calc(88px*var(--photo,1))] h-[calc(88px*var(--photo,1))]'), '旧的方形裁切还在')
  const tech = themeBlock(themes, 'tech')
  assert.ok(tech.includes('mt-4 mb-2 pb-1.5 border-b border-rule-strong'), '模块标题字号变大后要带下横线分隔')
  assert.ok(tech.includes('text-[calc(14px*var(--fs,1))]'), '模块标题字号应放大到 14px')
  assert.ok(!tech.includes('before:content-[""] before:w-4 before:h-px before:bg-gold-ink'), '旧的古金短线章节名还在')
  assert.ok(!tech.includes('border-biz-navy/40 px-2 py-1'), '旧的章节名方框还在')
  assert.ok(tech.includes('bg-[#f7f4ec] px-2 py-1 mt-2 mb-0.5'), '职位底纹要保留，用户没让取消')
  assert.ok(!tech.includes('bg-[#eef1f6]'), '旧的冷蓝灰底纹还在')
  assert.ok(!preview.includes('socialAbbr'), '旧的 TEL/MAIL 字段表残留')
})

check('典雅（原学术经典）：居中题名页保留，去掉中文序号与两处多余分界线', () => {
  assert.ok(preview.includes('w-[calc(80px*var(--photo,1))] h-[calc(104px*var(--photo,1))]'))
  assert.ok(themes.includes('p-[calc(40px*var(--pad,1))] serif-digits text-ink'))
  assert.ok(!themes.includes('p-[calc(48px*var(--pad,1))] serif-digits text-ink'), '旧的学术正文边距还在')
  assert.ok(!/numbered:\s*true/.test(themeBlock(themes, 'academic')), '典雅模板还在显示一二三序号')
  const academicStart = preview.indexOf('// 典雅：')
  assert.ok(academicStart >= 0, '找不到典雅抬头分支')
  const academicPreview = preview.slice(academicStart)
  assert.ok(academicPreview.includes('<div className="mb-3">'), '典雅抬头不该再有底部分界线')
  assert.ok(!academicPreview.includes('w-8 h-px bg-gold-ink mx-auto mb-1.5'), '姓名上方的小金线还在')
})

check('两套新模板都给加粗公司名上了深蓝，且旧的大字号样式没有残留', () => {
  assert.equal(themes.split('[&_strong]:text-biz-navy').length - 1, 2)
  assert.ok(!themes.includes('leading-[calc(1.9*var(--lh,1))]'))
  assert.ok(!themes.includes('leading-[calc(1.78*var(--lh,1))]'))
})

check('单文件版（用户双击的那个 HTML）已重新构建，带上三套新页签名且无「简约」', () => {
  for (const label of ['正式', '精炼', '典雅']) {
    assert.ok(standalone.includes(label), `单文件版里找不到「${label}」页签，需重新跑 inline_build.py`)
  }
  assert.ok(!standalone.includes('简约'), '单文件版仍有已删除的「简约」页签')
  assert.ok(standalone.includes('w-[calc(88px*var(--photo,1))] h-auto object-contain'))
})

check('页签仍按数组顺序渲染罗马数字 I/II/III', () => {
  const header = read('src/components/Header.tsx')
  assert.match(header, /\{ROMAN\[i\] \?\? t\.id\}/)
  assert.ok(header.includes("const ROMAN = ['I', 'II', 'III']"), '罗马数字应只留三套')
})

console.log(`\n模板顺序与三套模板样式 ${passed} 项全部通过`)
