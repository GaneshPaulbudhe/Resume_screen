import type { ComponentPropsWithoutRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Keep native details/summary behavior and expose one decorative indicator. */
export function DisclosureSummary({ children, className, ...props }: ComponentPropsWithoutRef<'summary'>) {
  return <summary className={cn('disclosure-summary', className)} {...props}>
    <span className="disclosure-summary-content">{children}</span>
    <ChevronDown size={16} className="disclosure-chevron" aria-hidden="true" focusable="false" />
  </summary>
}
