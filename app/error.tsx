'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="max-w-6xl mx-auto p-8"><section className="theme-panel p-6 space-y-4"><h1 role="alert" className="theme-title text-xl">Unable to open this view</h1><p>The connection may have been interrupted. Try opening the view again.</p><button className="metallic-button px-4 py-2" onClick={reset}>Try again</button></section></main>
}
