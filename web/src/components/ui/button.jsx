import { m, useReducedMotion } from 'motion/react'

const variants = {
  primary: 'landing-primary-btn',
  secondary: 'landing-secondary-btn',
  header: 'sb-header-cta'
}

/** Small native button primitive with shadcn-style variants for the landing page. */
export function Button({ variant = 'primary', className = '', children, ...props }) {
  const reduceMotion = useReducedMotion()

  return (
    <m.button
      type="button"
      className={`${variants[variant] || variants.primary} ${className}`.trim()}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      {...props}
    >
      {children}
    </m.button>
  )
}
