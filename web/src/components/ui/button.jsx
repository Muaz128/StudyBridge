import { m, useReducedMotion } from 'motion/react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva('inline-flex items-center justify-center gap-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', {
  variants: {
    variant: {
      primary: 'landing-primary-btn',
      secondary: 'landing-secondary-btn',
      header: 'sb-header-cta'
    }
  },
  defaultVariants: { variant: 'primary' }
})

/** Small native button primitive with shadcn-style variants for the landing page. */
export function Button({ variant = 'primary', className = '', children, ...props }) {
  const reduceMotion = useReducedMotion()

  return (
    <m.button
      type="button"
      data-slot="button"
      className={cn(buttonVariants({ variant }), className)}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      {...props}
    >
      {children}
    </m.button>
  )
}
