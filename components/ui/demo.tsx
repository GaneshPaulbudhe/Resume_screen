'use client'

import { AuroraBackground } from '@/components/ui/aurora-background'
import { LandingIntro } from '@/components/landing-intro'

/** Optional isolated preview; the application keeps its complete existing workflow. */
export function AuroraBackgroundDemo() {
  return <AuroraBackground className="min-h-screen flex items-center justify-center p-8">
    <LandingIntro />
  </AuroraBackground>
}
