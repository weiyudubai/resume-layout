import { forwardRef, type CSSProperties, type ReactNode } from 'react'
import type { ResumeData, ThemeId } from '../types'
import { socialEntries, type SocialEntry } from '../social'
import { MD_THEMES } from '../themes'
import { renderMarkdown } from '../markdown'
import { type LayoutTune } from '../layout'
import { WeChatIcon, XiaohongshuIcon, GithubIcon, WebsiteIcon, PhoneIcon, MailIcon } from './BrandIcons'

interface Props {
  data: ResumeData
  theme: ThemeId
  layout: LayoutTune
}

/**
 * 一条社媒的文案口径：
 * - legacy：公众号 / 小红书 显示「平台名 + 账号」，GitHub 显示完整地址（商务正式、学术经典沿用原样）
 * - tagged：三个平台统一成「平台名 + 账号」，读起来是一组
 * - bare：只显示账号（清爽版/密集版/学术版的紧凑抬头只放账号）
 */
type SocialVariant = 'legacy' | 'tagged' | 'bare'

/** 一条社媒：logo + 文案。有主页的输出 <a>（GitHub / 小红书 / 个人网站），浏览器打印 PDF 时通常会保留成可点链接 */
function SocialItem({ entry, variant = 'legacy' }: { entry: SocialEntry; variant?: SocialVariant }) {
  // 三个 logo 视觉重量对齐：微信气泡本身宽、占面积大，压一点高度；红方块与猫头鹰同尺寸
  const icon =
    entry.kind === 'wechat' ? (
      <WeChatIcon className="shrink-0 w-[0.98em] h-[0.88em] text-[#07C160]" />
    ) : entry.kind === 'xiaohongshu' ? (
      <XiaohongshuIcon className="shrink-0 w-[0.9em] h-[0.9em]" />
    ) : entry.kind === 'website' ? (
      <WebsiteIcon className="shrink-0 w-[0.9em] h-[0.9em] text-ink-2" />
    ) : (
      <GithubIcon className="shrink-0 w-[0.92em] h-[0.92em] text-ink-2" />
    )

  let text
  if (variant === 'bare') {
    text = entry.handle
  } else if (variant === 'tagged') {
    text = (
      <>
        <span className="opacity-60 mr-1">{entry.label}</span>
        {entry.handle}
      </>
    )
  } else {
    text = (
      <>
        {entry.kind !== 'github' && <span className="opacity-60 mr-1">{entry.label}</span>}
        {entry.text}
      </>
    )
  }

  const body = (
    <span className="inline-flex items-center gap-[0.4em]">
      {icon}
      <span>{text}</span>
    </span>
  )

  if (!entry.href) return body
  return (
    <a href={entry.href} target="_blank" rel="noreferrer" className="hover:underline underline-offset-2">
      {body}
    </a>
  )
}

/** 社媒单独占一行：三个平台并排，放不下自动换行，不会有悬空的分隔符 */
function SocialRow({
  socials,
  className,
  variant = 'legacy',
}: {
  socials: SocialEntry[]
  className: string
  variant?: SocialVariant
}) {
  if (!socials.length) return null
  return (
    <div className={className}>
      {socials.map((s) => (
        <SocialItem key={s.kind} entry={s} variant={variant} />
      ))}
    </div>
  )
}

/**
 * 电话 / 邮箱：图标 + 文本，四套主题共用。
 * 细线描边跟社媒的地球图标同一套，缩小到 0.9em 也不抢正文；纸面是矢量，打印不会糊。
 */
function ContactItem({
  icon,
  children,
  textClassName = '',
}: {
  icon: 'phone' | 'mail'
  children: ReactNode
  textClassName?: string
}) {
  const Icon = icon === 'phone' ? PhoneIcon : MailIcon
  return (
    <span className="inline-flex items-center gap-[0.4em]">
      <Icon className="shrink-0 w-[0.9em] h-[0.9em] text-ink-2" />
      <span className={textClassName}>{children}</span>
    </span>
  )
}

/** 简历头部：每个主题的版式与原站一致 */
function ResumeHeader({ data, theme }: Pick<Props, 'data' | 'theme'>) {
  const { name, jobTitle, phone, email, tagline, photo } = data
  const socials = socialEntries(data)

  if (theme === 'minimal') {
    // 清爽版：参考 Terry Chen 那张——姓名在左、联系方式竖排在右、一条细线收住页眉。
    // 保留我们的衬线姓名 + 深蓝/古金，照片放到最右；信息密、留白少，给正文多留一页的空间。
    return (
      <div className="mb-3 border-b border-rule-strong pb-2.5">
        <div className="flex items-start justify-between gap-5">
          <div className="flex-1 min-w-0">
            <h1 className="font-serif text-[calc(30px*var(--fs,1))] leading-[calc(1.1*var(--lh,1))] tracking-[0.02em] text-ink">
              {name}
            </h1>
            <p className="font-mono text-[calc(11px*var(--fs,1))] uppercase tracking-[0.16em] text-biz-navy mt-1">
              {jobTitle}
            </p>
            {tagline && (
              <p className="text-[calc(11.5px*var(--fs,1))] italic text-ink-2 mt-1 leading-[calc(1.5*var(--lh,1))]">
                {tagline}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-0.5 text-[calc(10.5px*var(--fs,1))] text-ink-2 shrink-0">
            {phone && <ContactItem icon="phone">{phone}</ContactItem>}
            {email && <ContactItem icon="mail">{email}</ContactItem>}
            <SocialRow
              socials={socials}
              variant="bare"
              className="flex flex-col items-end gap-0.5"
            />
          </div>
          {photo && (
            <img
              src={photo}
              alt="照片"
              className="w-[calc(68px*var(--photo,1))] h-[calc(86px*var(--photo,1))] object-cover border border-rule-strong shrink-0"
            />
          )}
        </div>
      </div>
    )
  }

  if (theme === 'business') {
    // 商务正式：用户主要用它压一页纸，抬头区按「信息密、留白少」收紧——
    // 照片缩小、各行 margin 收紧、联系方式字号降到与正文同档，省下的高度留给正文。
    return (
      <div className="mb-4 pb-3 flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="w-9 h-px bg-gold-ink mb-2" />
          <h1 className="text-[calc(32px*var(--fs,1))] font-bold mb-1.5 text-biz-navy">{name}</h1>
          <p className="font-mono text-[calc(11.5px*var(--fs,1))] uppercase tracking-[0.18em] text-gold-ink mb-1.5">
            {jobTitle}
          </p>
          {tagline && <p className="text-[calc(13px*var(--fs,1))] italic text-ink-2 mb-2">{tagline}</p>}
          <div className={`text-[calc(12.5px*var(--fs,1))] text-ink-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 ${tagline ? '' : 'mt-1'}`}>
            <ContactItem icon="phone" textClassName="font-semibold text-ink">
              {phone}
            </ContactItem>
            <span className="text-gold-ink">•</span>
            <ContactItem icon="mail">{email}</ContactItem>
          </div>
          <SocialRow
            socials={socials}
            className="mt-1 text-[calc(12.5px*var(--fs,1))] text-ink-2 flex flex-wrap items-center gap-x-4 gap-y-0.5"
          />
        </div>
        {photo && (
          <img
            src={photo}
            alt="照片"
            className="w-[calc(112px*var(--photo,1))] h-[calc(140px*var(--photo,1))] object-cover border border-rule-strong"
          />
        )}
      </div>
    )
  }

  if (theme === 'tech') {
    // 密集版：参考 John Doe 那张——居中姓名 + 一行联系方式，章节名带细框、职位带浅底纹。
    // 用我们的深蓝/古金替代原图的亮蓝，照片放在右侧，整页按「一页塞下」的密度排。
    return (
      <div className="mb-3">
        <div className="flex items-center justify-between gap-4">
          {/* 左侧占位：有照片时姓名仍保持视觉居中 */}
          {photo && <div className="w-[calc(88px*var(--photo,1))] shrink-0" />}
          <div className="flex-1 text-center min-w-0">
            <h1 className="text-[calc(26px*var(--fs,1))] font-bold tracking-[0.16em] leading-[calc(1.2*var(--lh,1))] text-ink">
              {name}
            </h1>
            <p className="font-mono text-[calc(10px*var(--fs,1))] uppercase tracking-[0.18em] text-gold-ink mt-1">
              {jobTitle}
            </p>
            {tagline && <p className="text-[calc(10.5px*var(--fs,1))] italic text-ink-2 mt-1">{tagline}</p>}
            <div className="mt-1 flex justify-center flex-wrap items-center gap-x-3 gap-y-0.5 text-[calc(10px*var(--fs,1))] text-ink-2">
              {phone && <ContactItem icon="phone">{phone}</ContactItem>}
              {email && <ContactItem icon="mail">{email}</ContactItem>}
              <SocialRow
                socials={socials}
                variant="bare"
                className="flex flex-wrap items-center gap-x-3 gap-y-0.5"
              />
            </div>
          </div>
          {photo && (
            <img
              src={photo}
              alt="照片"
              className="w-[calc(88px*var(--photo,1))] h-[calc(88px*var(--photo,1))] object-cover border border-rule-strong shrink-0"
            />
          )}
        </div>
      </div>
    )
  }

  // 学术版：保留居中题名页的气质（衬线姓名 + 古金短线），按两张参考做紧凑化。
  // 章标题仍用两侧发丝线，正文压到一页密度；照片在右，左侧占位保持视觉居中。
  return (
    <div className="mb-3 border-b border-rule-strong pb-2">
      <div className="flex items-center justify-between gap-4">
        {photo && <div className="w-[calc(80px*var(--photo,1))] shrink-0" />}
        <div className="flex-1 text-center min-w-0">
          <div className="w-8 h-px bg-gold-ink mx-auto mb-1.5" />
          <h1 className="font-serif text-[calc(28px*var(--fs,1))] font-bold tracking-[0.08em] text-ink">
            {name}
          </h1>
          <p className="font-mono text-[calc(10px*var(--fs,1))] uppercase tracking-[0.18em] text-gold-ink mt-1">
            {jobTitle}
          </p>
          {tagline && <p className="font-serif text-[calc(11px*var(--fs,1))] italic text-ink-2 mt-1">{tagline}</p>}
          <div className="mt-1 flex justify-center flex-wrap items-center gap-x-3 gap-y-0.5 text-[calc(10.5px*var(--fs,1))] text-ink-2">
            <ContactItem icon="phone">{phone}</ContactItem>
            <ContactItem icon="mail">{email}</ContactItem>
            <SocialRow
              socials={socials}
              variant="bare"
              className="flex flex-wrap items-center gap-x-3 gap-y-0.5"
            />
          </div>
        </div>
        {photo && (
          <img
            src={photo}
            alt="照片"
            className="w-[calc(80px*var(--photo,1))] h-[calc(104px*var(--photo,1))] object-cover shrink-0 border border-rule-strong"
          />
        )}
      </div>
    </div>
  )
}

const ResumePreview = forwardRef<HTMLDivElement, Props>(function ResumePreview(
  { data, theme, layout },
  ref,
) {
  const t = MD_THEMES[theme]
  // 排版微调通过 CSS 变量下发给纸面：字号/行距/照片/页边距倍率驱动 calc，字体用 data-font 挂选择器
  const style = {
    '--fs': layout.fontScale,
    '--lh': layout.lineScale,
    '--photo': layout.photoScale,
    '--pad': layout.marginScale,
  } as CSSProperties
  return (
    <div
      id="resume-preview"
      ref={ref}
      data-font={layout.font}
      style={style}
      className={`a4-paper bg-white ${t.paper}`}
    >
      <ResumeHeader data={data} theme={theme} />
      <div className="relative z-10 markdown-body">{renderMarkdown(data.markdown, t)}</div>
    </div>
  )
})

export default ResumePreview
