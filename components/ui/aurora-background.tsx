'use client'

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AuroraBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  showRadialGradient?: boolean
}

export function AuroraBackground({
  className,
  children,
  showRadialGradient = true,
  ...props
}: AuroraBackgroundProps) {
  const decoration = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = decoration.current
    if (!element) return
    const observer = new IntersectionObserver(entries => element.classList.toggle('is-paused', !entries[0].isIntersecting || document.hidden))
    const visibility = () => element.classList.toggle('is-paused', document.hidden || element.getBoundingClientRect().bottom < 0)
    observer.observe(element); document.addEventListener('visibilitychange', visibility)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  return <div className={cn('aurora-background relative isolate', className)} {...props}>
    <div ref={decoration} aria-hidden="true" className="aurora-decoration pointer-events-none absolute inset-0 overflow-hidden">
      <div className={cn('aurora-light-field after:animate-aurora', showRadialGradient && 'aurora-radial-mask')} />
    </div>
    <div className="relative z-10">{children}</div>
  </div>
}
