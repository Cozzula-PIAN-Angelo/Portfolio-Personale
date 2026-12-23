import type { ReactNode } from 'react'

export const container = 'mx-auto w-full max-w-[1200px] px-6 md:px-10'

export const pillPrimary =
  'inline-flex items-center gap-2 rounded-full bg-accent px-[1.375rem] py-[0.8125rem] text-[0.9375rem] font-semibold text-on-accent no-underline transition-[transform,filter] duration-200 hover:brightness-110 active:translate-y-px'

export const pillOutline =
  'inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink px-[1.3125rem] py-3 text-[0.9375rem] font-semibold text-ink no-underline transition-colors duration-200 hover:bg-ink hover:text-bg'

export const sectionTitle = 'font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.015em]'

export function ExternalLink({ href, children, className, srExtra }: { href: string; children: ReactNode; className?: string; srExtra: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> {srExtra}</span>
    </a>
  )
}
