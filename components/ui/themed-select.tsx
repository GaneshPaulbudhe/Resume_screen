'use client'

import { Children, Fragment, isValidElement, type ComponentPropsWithoutRef, type OptionHTMLAttributes, type ReactNode } from 'react'
import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

type Choice = { value: string; text: string; children: ReactNode; disabled?: boolean }
type ThemedSelectProps = Pick<ComponentPropsWithoutRef<'button'>, 'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'title'> & {
  value: string | number
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
  disabled?: boolean
}

const textContent = (children: ReactNode): string => Children.toArray(children).map(child =>
  typeof child === 'string' || typeof child === 'number' ? String(child)
    : isValidElement<{ children?: ReactNode }>(child) ? textContent(child.props.children) : '').join('')

function choices(children: ReactNode): Choice[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement<OptionHTMLAttributes<HTMLOptionElement>>(child)) return []
    if (child.type === Fragment) return choices(child.props.children)
    if (child.type !== 'option') return []
    const text = child.props.label ?? textContent(child.props.children)
    return [{ value: String(child.props.value ?? text), text, children: child.props.children, disabled: child.props.disabled }]
  })
}

/** Keep application values (including empty choices) separate from Radix IDs. */
const itemValue = (value: string | number) => `item:${value}`

export function ThemedSelect({ value, onValueChange, children, className, disabled, ...labelProps }: ThemedSelectProps) {
  const items = choices(children)
  return <Select.Root value={itemValue(value)} onValueChange={selected => onValueChange(selected.slice(5))} disabled={disabled}>
    <Select.Trigger {...labelProps} className={cn('theme-select-trigger', className)}>
      <span className="theme-select-value"><Select.Value placeholder="Select an option" /></span>
      <Select.Icon asChild><ChevronDown size={16} className="theme-select-chevron" aria-hidden="true" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content className="theme-select-content" position="popper" sideOffset={7} collisionPadding={12}>
        <Select.ScrollUpButton className="theme-select-scroll"><ChevronUp size={14} aria-hidden="true" /></Select.ScrollUpButton>
        <Select.Viewport className="theme-select-viewport">
          {items.map(item => <Select.Item key={itemValue(item.value)} value={itemValue(item.value)} textValue={item.text} disabled={item.disabled} className="theme-select-item">
            <Select.ItemText>{item.children}</Select.ItemText>
            <Select.ItemIndicator className="theme-select-check"><Check size={15} aria-hidden="true" /></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="theme-select-scroll"><ChevronDown size={14} aria-hidden="true" /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
}
