import { X } from 'lucide-react'

const steps = {
  input: ['1', 'Meet Maya, a fictional analyst', 'Maya helped four teams with SQL reporting. Choose Analyze Resume below to see how that compares with a role that asks for leadership.'],
  results: ['2', 'Does helping mean leading?', 'Compare the leadership requirement with Maya’s experience. Choose Edits, then Edit manually to test what happens when a rewrite changes the facts.'],
  edit: ['3', 'Put the wording to the test', 'Choose Try an exaggerated claim, then Check this edit. Compare the two changes, use the source-preserving alternative, check it again and accept it.'],
  export: ['4', 'Check the final copy', 'Compare the accepted edit with the original. Check the responsibility and team count, then open Resume and choose Download as PDF. Clear session when finished.'],
}

export default function SampleGuide({ step, dismiss }: { step: keyof typeof steps; dismiss: () => void }) {
  const [number, title, text] = steps[step]
  return <aside aria-label="Sample walkthrough" className="theme-inset mb-5 flex items-start gap-3 rounded-2xl p-4 sm:p-5 text-left">
    <div className="grow" role="status" aria-atomic="true">
      <p className="text-xs font-medium text-slate-600">Fictional sample · {number} of 4</p>
      <h3 className="mt-1 font-medium">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-700">{text}</p>
    </div>
    <button aria-label="Dismiss walkthrough" className="theme-secondary shrink-0 p-3" onClick={event => {
      const panel = event.currentTarget.closest('aside')
      const next = panel?.nextElementSibling?.querySelector<HTMLElement>('textarea, button, summary')
      ;(next ?? document.getElementById('workspace-main'))?.focus({ preventScroll: true })
      dismiss()
    }}><X size={16} aria-hidden="true" /></button>
  </aside>
}
