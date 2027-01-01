import Link from 'next/link'
import { PolicyPage } from '@/components/policy-page'

export const metadata = { title: 'How AI works | CareerLens' }

export default function AiTransparencyPage() {
  return (
    <PolicyPage path="/ai-transparency">
      <section className="theme-panel p-5">
        <h2>You choose when to use generative AI</h2>
        <p>You can compare a résumé with a job, check an edit and download a revised PDF without requesting a generative review. Each optional document review or rewrite asks for confirmation.</p>
      </section>
      <section>
        <h2>Reading and matching</h2>
        <p>Scanned pages may use OCR. Check reading order, names, dates and numbers after extraction. Rules identify recognized skills, count their overlap with the job description and look for evidence of activities and qualifications.</p>
        <p>Coverage measures the share of recognized job skills present in the résumé. A missing phrase can hide real experience. A listed skill alone does not establish proficiency. A clearer rewrite can leave coverage unchanged.</p>
      </section>
      <section>
        <h2>Optional review and rewriting</h2>
        <p>When enabled, a self-hosted language model receives the résumé and job text to generate feedback or wording suggestions. The reviewer perspectives are simulations. Suggestions can miss context or invent facts.</p>
        <p>CareerLens checks proposed edits against the source for changes such as increased quantities or greater responsibility. The checks can miss an error or block an accurate edit. Confirm the final wording yourself. Only you choose which changes to apply.</p>
      </section>
      <section>
        <h2>Fictional demo and writing tips</h2>
        <p>Google Gemini is disabled by default. When enabled, the unchanged sample uses a fixed fictional résumé and job description after confirmation. If Gemini fails, Qwen can take over. Evidence checks and locally applied writing patterns remain available even when both models are offline. General tips use a fixed topic. For your own documents you can separately authorize a masked résumé and job description. CareerLens masks text on its server, restores source details locally and checks suggestions against the originals. Uncertain previews stay on the self-hosted path. Masking cannot guarantee anonymity. Google processes requests under its <a href="https://ai.google.dev/gemini-api/terms">Gemini API terms</a>.</p>
      </section>
      <section>
        <h2>Career, salary and experimental tools</h2>
        <p>Career suggestions compare your text with occupation descriptions and skill requirements. An optional encoder can find related wording. Check credentials and regional requirements yourself. Salary comparisons use dated reference ranges or a benchmark you provide.</p>
        <p>Some installations include experimental passage retrieval, job wording analysis and graph models. Their predictions have separate limitations and do not establish discrimination, hiring likelihood or career outcomes. <Link href="/credits">See sources and credits</Link>.</p>
      </section>
    </PolicyPage>
  )
}
