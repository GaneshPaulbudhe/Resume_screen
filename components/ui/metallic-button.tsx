import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function MetallicButton({ className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn('metallic-button inline-flex items-center justify-center gap-3 px-7 py-3.5 text-sm font-medium', className)} {...props} />
}
