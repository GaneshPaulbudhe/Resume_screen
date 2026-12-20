'use client'

import type { HTMLAttributes, ReactNode } from 'react'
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
  return <div className={cn('aurora-background relative isolate', className)} {...props}>
    <div aria-hidden="true" className="aurora-decoration pointer-events-none absolute inset-0 overflow-hidden">
      <div className={cn('aurora-light-field after:animate-aurora', showRadialGradient && 'aurora-radial-mask')} />
    </div>
    <div className="relative z-10">{children}</div>
  </div>
}
