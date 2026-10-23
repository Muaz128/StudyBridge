import { useRef } from 'react'

/** Pointer-following color wash, adapted as a tiny local React Bits-style effect. */
export function SpotlightCard({ className = '', children, ...props }) {
  const cardRef = useRef(null)

  const moveSpotlight = event => {
    if (event.pointerType !== 'mouse') return
    const bounds = cardRef.current?.getBoundingClientRect()
    if (!bounds) return
    cardRef.current.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`)
    cardRef.current.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`)
  }

  return <article ref={cardRef} className={`feature-item-card spotlight-card ${className}`.trim()} onPointerMove={moveSpotlight} {...props}>{children}</article>
}
