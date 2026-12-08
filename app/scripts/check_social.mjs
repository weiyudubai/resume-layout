#!/usr/bin/env node
/**
 * 社媒字段校验：GitHub / 小红书主页 / 作品集输入归一化、条目过滤与排序。
 * 跑法：cd app && npm test（Node 24 原生跑 .ts，不需要编译）
 */
import assert from 'node:assert/strict'
import {
  githubHandle,
  socialAbbr,
  socialEntries,
  xiaohongshuHref,
  websiteDisplay,
  websiteDomain,
  websiteHref,
} from '../src/social.ts'
import { DEFAULT_DATA } from '../src/types.ts'

let passed = 0
const check = (name, fn) => {
  fn()
  passed++
  console.log(`✓ ${name}`)
}

check('GitHub 只填用户名', () => {
  assert.equal(githubHandle('example'), 'example')
})

check('GitHub 填完整主页 URL', () => {
  assert.equal(githubHandle('https://github.com/example'), 'example')
  assert.equal(githubHandle('http://www.github.com/example/'), 'example')
})

check('GitHub 填省略协议的主页', () => {
  assert.equal(githubHandle('github.com/example'), 'example')
})

check('GitHub 填具体仓库地址时取用户名', () => {
  assert.equal(githubHandle('https://github.com/example/resume-tool'), 'example')
})

check('GitHub 去掉首尾空格与 @', () => {
  assert.equal(githubHandle('  @example  '), 'example')
})

check('GitHub 为空时返回空串', () => {
  assert.equal(githubHandle(''), '')
  assert.equal(githubHandle('   '), '')
})

check('社媒全空时不产生条目', () => {
  assert.deepEqual(socialEntries({ wechat: '', xiaohongshu: '', github: '' }), [])
})

check('社媒按 公众号 → 小红书 → GitHub 排序，GitHub 带链接', () => {
  const entries = socialEntries({
    wechat: '示例账号',
    xiaohongshu: '示例账号',
    github: 'https://github.com/example',
  })
  assert.deepEqual(
    entries.map((e) => e.kind),
    ['wechat', 'xiaohongshu', 'github'],
  )
  assert.deepEqual(
    entries.map((e) => e.text),
    ['示例账号', '示例账号', 'github.com/example'],
  )
  assert.equal(entries[0].href, undefined)
  assert.equal(entries[1].href, undefined)
  assert.equal(entries[2].href, 'https://github.com/example')
})

check('handle 字段给精炼/典雅的 bare 版式用：GitHub 只给账号名', () => {
  const entries = socialEntries({
    wechat: '示例账号',
    xiaohongshu: '示例账号',
    github: 'https://github.com/example',
  })
  assert.deepEqual(
    entries.map((e) => e.handle),
    ['示例账号', '示例账号', 'example'],
  )
  assert.deepEqual(
    entries.map((e) => e.label),
    ['公众号', '小红书', 'GitHub'],
  )
})

check('单项为空时只输出填了的社媒', () => {
  const entries = socialEntries({ wechat: '  ', xiaohongshu: ' 示例账号 ', github: '' })
  assert.equal(entries.length, 1)
  assert.equal(entries[0].kind, 'xiaohongshu')
  assert.equal(entries[0].text, '示例账号')
})

check('作品集去掉协议、www 和末尾斜杠', () => {
  assert.equal(websiteDomain('https://example.com/'), 'example.com')
  assert.equal(websiteDomain('http://www.example.com/'), 'example.com')
  assert.equal(websiteDomain('  example.com  '), 'example.com')
  assert.equal(websiteDomain(''), '')
  assert.equal(websiteDomain('   '), '')
})

check('作品集链接没写协议就补 https://', () => {
  assert.equal(websiteHref('https://example.com/'), 'https://example.com/')
  assert.equal(websiteHref('example.com'), 'https://example.com')
  assert.equal(websiteHref(''), undefined)
})

check('作品集纸面显示完整网址：协议要可见，方便 HR 手动复制', () => {
  assert.equal(websiteDisplay('https://vita17170.me/'), 'https://vita17170.me/')
  assert.equal(websiteDisplay('vita17170.me'), 'https://vita17170.me')
  assert.equal(websiteDisplay('https://example.com/portfolio'), 'https://example.com/portfolio')
  assert.equal(websiteDisplay(''), '')
})

check('作品集空值不产生条目，填了就排在最后且 text/handle/href 都是完整网址', () => {
  const base = { wechat: '示例账号', xiaohongshu: '示例账号', github: 'example' }
  assert.equal(socialEntries({ ...base, website: '' }).length, 3)
  const entries = socialEntries({ ...base, website: 'https://vita17170.me/' })
  assert.deepEqual(
    entries.map((e) => e.kind),
    ['wechat', 'xiaohongshu', 'github', 'website'],
  )
  const web = entries[3]
  assert.equal(web.label, '作品集')
  assert.equal(web.text, 'https://vita17170.me/')
  assert.equal(web.handle, 'https://vita17170.me/')
  assert.equal(web.href, 'https://vita17170.me/')
})

check('小红书主页链接没写协议就补 https://，空值不产生链接', () => {
  const url = 'https://www.xiaohongshu.com/user/profile/000000000000000000000000'
  assert.equal(xiaohongshuHref(url), url)
  assert.equal(
    xiaohongshuHref('www.xiaohongshu.com/user/profile/000000000000000000000000'),
    'https://www.xiaohongshu.com/user/profile/000000000000000000000000',
  )
  assert.equal(xiaohongshuHref(''), undefined)
  assert.equal(xiaohongshuHref(undefined), undefined)
})

check('小红书接上主页后，纸面仍显示账号名但链接能点', () => {
  const url = 'https://www.xiaohongshu.com/user/profile/000000000000000000000000'
  const entries = socialEntries({ xiaohongshu: '示例账号', xiaohongshuUrl: url })
  assert.equal(entries.length, 1)
  assert.equal(entries[0].kind, 'xiaohongshu')
  assert.equal(entries[0].text, '示例账号')
  assert.equal(entries[0].handle, '示例账号')
  assert.equal(entries[0].href, url)
  // 老数据没有这个字段时，不凭空造链接
  assert.equal(socialEntries({ xiaohongshu: '示例账号' })[0].href, undefined)
})

check('默认数据的小红书主页保持为空', () => {
  assert.equal(DEFAULT_DATA.xiaohongshuUrl, '')
})

check('旧字段表给四个平台不同的短标签', () => {
  assert.equal(socialAbbr('wechat'), 'WX')
  assert.equal(socialAbbr('xiaohongshu'), 'RED')
  assert.equal(socialAbbr('github'), 'GH')
  assert.equal(socialAbbr('website'), 'WEB')
})

check('默认数据社媒字段一律留空，不预填示例值', () => {
  for (const key of ['wechat', 'wechatId', 'xiaohongshu', 'xiaohongshuUrl', 'github', 'website']) {
    assert.equal(DEFAULT_DATA[key], '', `${key} 不该预填示例值`)
  }
})

console.log(`\n社媒校验通过：${passed} 项`)
