import Link from 'next/link'
import type { ReactNode } from 'react'

const pages = {
  '/privacy': 'Privacy and AI',
  '/terms': 'Terms of use',
  '/ai-transparency': 'How AI works',
  '/credits': 'Licences and credits',
}

export function PolicyPage({ path, children }: { path: keyof typeof pages; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-7 px-5 py-10 text-[var(--ui-ink)] sm:py-14">
      <header className="theme-page-intro space-y-4">
        <Link className="text-sm underline underline-offset-4" href="/">Back to CareerLens</Link>
        <h1 className="theme-page-title text-3xl sm:text-4xl">{pages[path]}</h1>
        <p className="text-sm text-neutral-600">Updated <time dateTime="2026-12-27">27 December 2026</time></p>
        <nav aria-label="Policies and credits" className="flex flex-wrap gap-2 text-sm">
          {Object.entries(pages).map(([href, label]) => (
            <Link key={href} href={href} aria-current={href === path ? 'page' : undefined}
              className={href === path ? 'inline-flex min-h-11 items-center rounded-full bg-neutral-900 px-4 text-white' : 'theme-secondary'}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="space-y-7 leading-7 [overflow-wrap:anywhere] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-xl [&_h2]:font-medium [&_section]:space-y-2">
        {children}
      </div>
      <footer className="border-t border-slate-200 pt-5 text-sm">
        <Link href="/privacy#contact" className="underline underline-offset-4">Contact, complaints and security reports</Link>
      </footer>
    </main>
  )
}
