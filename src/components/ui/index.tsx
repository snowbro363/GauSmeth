import * as React from 'react'
import { useInView } from 'framer-motion'
import { Slot } from '@radix-ui/react-slot'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

// Local shadcn/ui-style primitives keep presentation shared and Radix keyboard behavior intact.
const button = cva('btn', {
  variants: {
    variant: {
      primary: 'btn-primary',
      outline: 'btn-outline',
      ghost: 'btn-ghost',
    },
  },
  defaultVariants: { variant: 'primary' },
})
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof button> & { asChild?: boolean }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, asChild, variant, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        className={cn(button({ variant }), className)}
        {...props}
      />
    )
  },
)
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn('input', className)}
    autoComplete="off"
    spellCheck={false}
    {...props}
  />
))
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const ref = React.useRef<HTMLElement>(null)
  const entered = useInView(ref, { once: true })
  return <section ref={ref} data-entered={entered} className={cn('card', className)} {...props} />
}
export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('badge', className)} {...props} />
}
export function Alert({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div role="alert" className={cn('alert', className)} {...props} />
}
export const Tabs = TabsPrimitive.Root
export const TabsList = TabsPrimitive.List
export const TabsTrigger = TabsPrimitive.Trigger
export const TabsContent = TabsPrimitive.Content
export const Collapsible = CollapsiblePrimitive.Root
export const CollapsibleContent = CollapsiblePrimitive.Content
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger
export const TooltipProvider = TooltipPrimitive.Provider
export function Tooltip({
  label,
  children,
}: {
  label: string
  children: React.ReactElement
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content sideOffset={7} className="tooltip">
          {label}
          <TooltipPrimitive.Arrow />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
