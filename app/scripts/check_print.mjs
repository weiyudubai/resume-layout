#!/usr/bin/env node
/**
 * 打印导出校验：确认界面上的即时提示（toast）不会被印进导出的 PDF。
 * 起因：删版本后 2.6 秒内点导出 PDF，屏幕下方的「已删除该存档」会一起打印出来。
 * 跑法：cd app && npm test
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, root), 'utf8')

const app = read('src/App.tsx')
const css = read('src/index.css')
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

// 提示条与打印隐藏规则必须同时存在，少一边都会漏印
const hiddenInPrint = /\.toast-notice[^{}]*\{[^{}]*display:\s*none\s*!important/

check('版本操作提示条带上了 toast-notice 类', () => {
  assert.match(app, /className="toast-notice fixed bottom-6/)
})

check('@media print 把 toast-notice 隐藏掉（且不依赖 !important 之外的东西）', () => {
  const block = css.match(/@media print\s*\{([\s\S]*?)\n\}/)
  assert.ok(block, 'index.css 缺 @media print 块')
  assert.match(block[1], hiddenInPrint, '打印样式里没有隐藏 toast-notice')
})

check('单文件版（用户双击的那个 HTML）也带上了这条打印隐藏规则', () => {
  assert.match(standalone, hiddenInPrint, '简历排版助手.html 里打印样式没生效，需重新 inline_build.py')
})

check('打印隐藏的只是提示条，版本操作提示本身仍在', () => {
  assert.match(app, /persistVersions\(removeVersion\(versions, id\), '已删除该存档'\)/)
  assert.match(app, /\{versionMsg\}/)
})

check('PDF 导出仍然走浏览器打印（没被引擎替换）', () => {
  assert.match(app, /window\.print\(\)/)
})

console.log(`\n打印导出 ${passed} 项全部通过`)
