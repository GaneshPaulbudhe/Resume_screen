'use client'

import { useState } from 'react'
import { ArrowRight, Check, FileCheck2, Fingerprint, ScanLine } from 'lucide-react'
import editDemo from '@/data/edit_demo.json'

/** A labeled fictional specimen, independent of the visitor's document session. */
export function LandingPreview() {
  const [version, setVersion] = useState<'original' | 'refined'>('refined')
  const original = editDemo.source.replace(/^-\s*/, '')
  const refined = original.replace(/^Helped with /, 'Supported ')
  const sentence = version === 'refined' ? refined : original
  return <section className="hero-proof" aria-label="Fictional résumé edit preview">
    <div className="hero-proof-main">
      <div className="hero-proof-topline">
        <span className="hero-proof-label"><span className="hero-proof-icon"><FileCheck2 size={15} aria-hidden="true" /></span>Small edit. Same experience.</span>
        <span className="hero-specimen-label">Fictional example</span>
      </div>
      <div className="hero-version-switch" role="group" aria-label="Preview wording">
        <button type="button" aria-pressed={version === 'original'} onClick={() => setVersion('original')}>Original</button>
        <ArrowRight size={12} aria-hidden="true" />
        <button type="button" aria-pressed={version === 'refined'} onClick={() => setVersion('refined')}>Refined <Check size={11} aria-hidden="true" /></button>
      </div>
      <p className="hero-proof-sentence" aria-live="polite">{sentence.split(/(SQL|4 internal teams)/g).map((part, index) => /^(SQL|4 internal teams)$/.test(part) ? <mark key={index}>{part}</mark> : part)}</p>
      <p className="hero-proof-footnote"><Fingerprint size={13} aria-hidden="true" />Your contribution and numbers stay intact.</p>
    </div>
    <div className="hero-proof-aside">
      <span className="hero-aside-icon"><ScanLine size={18} aria-hidden="true" /></span>
      <p className="hero-aside-heading">Every change,<br />grounded in you.</p>
      <ul><li><Check size={12} aria-hidden="true" />Source evidence</li><li><Check size={12} aria-hidden="true" />Checked against source</li><li><Check size={12} aria-hidden="true" />Your final say</li></ul>
    </div>
  </section>
}
