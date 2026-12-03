import type { ThemeId } from './types'

/** 每个主题下 Markdown 各元素的样式（与原站逐一对应） */
export interface MdTheme {
  paper: string
  h2: string
  h3: string
  dateSpan: string
  ul: string
  li: string
  p: string
  table: string
  th: string
  td: string
  hr: string
  /** 个人简介段落底纹：只垫在「个人简介」这一节的正文下，其它模块素净 */
  summary?: string
  /** 创意设计主题：h2 标题下方的高亮笔刷 */
  h2Highlight?: boolean
  /** 分节是否带中文序号（早期学术主题用，现在四套都不启用） */
  numbered?: boolean
}

/**
 * 纸面样式：Signal Theme 的「浅色版」——
 * 深墨正文（#1a2030）、古金标题（#8a6c34，白纸上要读得清）、
 * 米灰分隔线（#cac4b4），纸本身始终留白，保证打印投 HR 是白纸黑字。
 */
export const MD_THEMES: Record<ThemeId, MdTheme> = {
  // 简约：参考 Terry Chen 那张——衬线姓名 + 深蓝小标题 + 古金短线，正文按一页纸密度排。
  minimal: {
    paper: 'p-[calc(40px*var(--pad,1))] font-serif text-ink [&_strong]:text-biz-navy',
    h2: 'mt-4 mb-2 font-mono text-[calc(13px*var(--fs,1))] uppercase tracking-[0.18em] text-biz-navy flex items-center gap-2 before:content-[""] before:w-6 before:h-px before:bg-gold-ink before:shrink-0',
    h3: 'text-[calc(12.5px*var(--fs,1))] font-bold text-ink mt-2.5 mb-0.5',
    dateSpan: 'font-mono text-[calc(10px*var(--fs,1))] tracking-[0.04em] italic text-ink-2 block mb-0.5',
    ul: 'list-none space-y-[1px] mb-2',
    li: 'text-[calc(11.5px*var(--fs,1))] leading-[calc(1.55*var(--lh,1))] text-[#3a4050] relative pl-3.5 before:content-["•"] before:absolute before:left-0 before:text-gold-ink',
    p: 'text-[calc(11.5px*var(--fs,1))] leading-[calc(1.55*var(--lh,1))] text-[#3a4050] mb-1.5 text-justify',
    table: 'w-full text-[calc(10.5px*var(--fs,1))] border-collapse mb-2',
    th: 'border-b border-ink/70 px-1.5 py-1 font-bold text-left text-ink',
    td: 'border-b border-rule px-1.5 py-1 text-[#3a4050]',
    hr: 'border-rule my-3',
  },
  // 正式：深海军蓝页眉 + 古金短线，像一份战略咨询报告的章节页
  business: {
    paper: 'p-[calc(40px*var(--pad,1))] serif-digits text-ink leading-[calc(1.375*var(--lh,1))]',
    h2: 'mt-5 mb-3 pb-2 border-b border-rule-strong font-mono text-[calc(16px*var(--fs,1))] font-medium uppercase tracking-[0.18em] text-biz-navy flex items-center gap-3 before:content-[""] before:w-9 before:h-px before:bg-gold-ink before:shrink-0',
    h3: 'text-[calc(14.5px*var(--fs,1))] font-bold text-ink mt-4',
    dateSpan: 'text-[calc(13px*var(--fs,1))] text-ink-2 mb-1 block italic',
    ul: 'list-disc ml-5 space-y-1 mb-3 marker:text-gold-ink',
    li: 'text-[calc(13.5px*var(--fs,1))] text-[#3a4050] pl-1',
    p: 'text-[calc(13.5px*var(--fs,1))] text-[#3a4050] mb-2 text-justify',
    table: 'w-full text-[calc(13px*var(--fs,1))] border-collapse mb-4',
    th: 'border border-rule-strong p-2 bg-[#f7f4ec] font-bold text-left text-ink',
    td: 'border border-rule-strong p-2',
    hr: 'border-rule-strong my-6',
  },
  // 紧凑：参考 John Doe 那张——章节名细框、职位浅底纹条、箭头 bullet，整页按一页纸密度排。
  // 原图的亮蓝换成我们的深蓝/古金，保留照片。
  tech: {
    paper: 'p-[calc(36px*var(--pad,1))] font-sans text-ink [&_strong]:text-biz-navy',
    h2: 'mt-3 mb-1.5 font-mono text-[calc(12px*var(--fs,1))] font-bold uppercase tracking-[0.14em] text-biz-navy flex items-center gap-2 before:content-[""] before:w-4 before:h-px before:bg-gold-ink before:shrink-0',
    h3: 'text-[calc(11.5px*var(--fs,1))] font-bold text-ink mt-2 mb-0.5',
    dateSpan: 'font-mono text-[calc(9.5px*var(--fs,1))] tracking-[0.04em] text-ink-2 text-right block -mt-0.5 mb-0.5',
    ul: 'list-none space-y-0 mb-1.5',
    li: 'text-[calc(10.5px*var(--fs,1))] leading-[calc(1.5*var(--lh,1))] text-[#3a4050] relative pl-3.5 before:content-["➢"] before:absolute before:left-0 before:text-[calc(8px*var(--fs,1))] before:text-biz-navy',
    p: 'text-[calc(10.5px*var(--fs,1))] leading-[calc(1.5*var(--lh,1))] text-[#3a4050] mb-1 text-justify',
    summary: 'text-[calc(10.5px*var(--fs,1))] leading-[calc(1.5*var(--lh,1))] text-[#3a4050] mb-1 text-justify bg-[#f7f4ec] px-2 py-1.5 border-l-2 border-gold-ink',
    table: 'w-full text-[calc(10px*var(--fs,1))] border-collapse mb-2',
    th: 'border-b border-ink/70 px-1.5 py-1 font-mono font-bold text-left text-ink',
    td: 'border-b border-rule px-1.5 py-1 text-[#3a4050]',
    hr: 'border-rule my-2',
  },
  // 学术：保留居中题名页 + 两侧发丝线的题名页气质，按参考模板压到一页纸密度。
  academic: {
    paper: 'p-[calc(40px*var(--pad,1))] serif-digits text-ink [&_strong]:text-biz-navy',
    h2: 'mt-4 mb-2 font-mono text-[calc(13.5px*var(--fs,1))] font-medium uppercase tracking-[0.16em] text-ink flex items-center gap-2 before:content-[""] before:flex-1 before:h-px before:bg-rule-strong after:content-[""] after:flex-1 after:h-px after:bg-rule-strong',
    h3: 'text-[calc(12.5px*var(--fs,1))] font-bold text-ink mt-2.5 mb-0.5',
    dateSpan: 'text-[calc(11px*var(--fs,1))] text-ink-2 italic mb-0.5 block',
    ul: 'list-disc ml-5 space-y-[1px] mb-2 marker:text-gold-ink',
    li: 'text-[calc(12px*var(--fs,1))] leading-[calc(1.55*var(--lh,1))] text-[#3a4050] pl-1',
    p: 'text-[calc(12px*var(--fs,1))] text-[#3a4050] mb-1.5 leading-[calc(1.55*var(--lh,1))] text-justify',
    table: 'w-full text-[calc(11.5px*var(--fs,1))] border-collapse mb-2',
    th: 'border border-rule-strong px-1.5 py-1 bg-[#f7f4ec] font-bold text-left text-ink',
    td: 'border border-rule-strong px-1.5 py-1',
    hr: 'border-rule-strong my-3',
  },
}
