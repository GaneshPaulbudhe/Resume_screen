'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, LockKeyhole, Play, ScanLine, Sparkles } from 'lucide-react'
import { MetallicButton } from '@/components/ui/metallic-button'
import { LandingPreview } from '@/components/landing-preview'

export function LandingIntro({ onStart, onSample }: { onStart?: () => void; onSample?: () => void }) {
  const reducedMotion = useReducedMotion()
  return <motion.div
    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: reducedMotion ? 0 : 0.65, ease: 'easeOut' }}
    className="landing-intro landing-hero"
  >
    <div className="hero-introduction">
      <h1 className="hero-headline">Your experience.<br /><span>A clearer story.</span></h1>
      <p className="hero-description">Bring your experience into focus.<br className="hidden sm:block" /> Match a role, refine your résumé, and keep every fact yours.</p>
      {(onStart || onSample) && <div className="hero-actions">
        {onStart && <MetallicButton onClick={onStart} className="hero-primary">Refine my résumé <ArrowUpRight size={16} aria-hidden="true" /></MetallicButton>}
        {onSample && <button type="button" className="glass-button hero-secondary" onClick={onSample}><Play size={13} aria-hidden="true" />Explore a sample</button>}
      </div>}
      <p className="hero-trust"><LockKeyhole size={12} aria-hidden="true" /><span>No account. No saved history. You decide what changes.</span></p>
    </div>
    <div className="hero-preview-wrap">
      <div className="hero-grid-frame" aria-hidden="true"><div className="hero-grid" /></div>
      <LandingPreview />
    </div>
    <div className="hero-steps" aria-label="How CareerLens works">
      <span><ScanLine size={14} aria-hidden="true" />Find the fit</span><i aria-hidden="true" />
      <span><Sparkles size={14} aria-hidden="true" />Refine the details</span><i aria-hidden="true" />
      <span><ArrowDown size={14} aria-hidden="true" />Make it yours</span>
    </div>
  </motion.div>
}
