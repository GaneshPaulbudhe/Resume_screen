import AiDemo from './workspace'

export const dynamic = 'force-dynamic'

export default function DemoPage() {
  if (process.env.CAREERLENS_PUBLIC === 'true' && process.env.CAREERLENS_FICTIONAL_DEMO !== 'true') {
    return <main className="mx-auto max-w-xl space-y-4 px-5 py-16">
      <h1 className="theme-page-title text-3xl">Fictional examples</h1>
      <p>External AI is disabled for this preview. Choose “Explore a sample” on the home page to try analysis, editing and export.</p>
      <a className="theme-secondary" href="/">Go to CareerLens</a>
    </main>
  }
  return <AiDemo />
}
