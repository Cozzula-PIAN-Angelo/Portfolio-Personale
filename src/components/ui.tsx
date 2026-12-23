import type { ReactNode } from 'react'

export const buttonPrimary =
  'inline-flex items-center gap-2 bg-ink px-[1.4rem] py-[0.8rem] font-semibold text-bg no-underline transition-colors duration-500 hover:underline'

export const buttonOutline =
  'inline-flex items-center gap-2 border border-ink px-[1.35rem] py-[0.75rem] font-semibold text-ink no-underline hover:underline'

export const textLink = 'font-semibold text-ink underline hover:decoration-2'

export function ExternalLink({ href, children, className, srExtra }: { href: string; children: ReactNode; className?: string; srExtra: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> {srExtra}</span>
    </a>
  )
}
