import { readFile } from 'node:fs/promises'
import { PolicyPage } from '@/components/policy-page'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'

export const metadata = { title: 'Licences and credits | CareerLens' }

// Read the notices shipped with the installed versions during static generation.
const notices = [
  ['PDF.js', 'pdfjs-dist/LICENSE'],
  ['React', 'react/LICENSE'],
  ['React DOM', 'react-dom/LICENSE'],
  ['Next.js', 'next/license.md'],
  ['Tailwind CSS', 'tailwindcss/LICENSE'],
  ['Radix Select', '@radix-ui/react-select/LICENSE'],
  ['Motion', 'framer-motion/LICENSE.md'],
  ['Lucide React', 'lucide-react/LICENSE'],
  ['clsx', 'clsx/license'],
  ['tailwind-merge', 'tailwind-merge/LICENSE.md'],
]

export default async function CreditsPage() {
  const licences = await Promise.all(notices.map(async ([name, file]) => ({
    name, text: await readFile(`node_modules/${file}`, 'utf8'),
  })))

  return (
    <PolicyPage path="/credits">
      <section>
        <h2>Occupations and job listings</h2>
        <p>Career matches use the European Commission’s <a href="https://esco.ec.europa.eu/en/use-esco/use-esco-services-api">ESCO classification v1.1.2</a> when installed. CareerLens extracts, reformats and indexes English occupation and skill records and may generate text embeddings. EU-owned material follows the <a href="https://commission.europa.eu/legal-notice_en">Commission’s reuse notice</a> and <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> where applicable. CareerLens produces the rankings independently.</p>
        <p>Where enabled, job search uses listings from <a href="https://www.arbeitnow.com/">Arbeitnow</a> and <a href="https://remoteok.com/">Remote OK</a>. Descriptions are converted to plain text. Missing or oversized descriptions cannot be imported. Feeds can be cached for six hours. Check the linked original for eligibility and application instructions. The <a href="https://ncs.gov.in/job-listing">National Career Service</a> opens separately. Built-in examples are fictional.</p>
      </section>
      <section>
        <h2>India salary references</h2>
        <p>Selected 2025 ranges come from <a href="https://syncwell.co.in/syncwell-infotech-2025-it-software-salary-survey-report/">Syncwell’s IT salary report</a> and <a href="https://www.foundit.in/career-advice/wp-content/uploads/2025/11/Salary-Trends-Report.pdf">foundit’s October salary report (PDF)</a>. Industry ranges and role-specific compensation figures have different coverage and pay definitions.</p>
      </section>
      <section>
        <h2>Document processing and models</h2>
        <p>The Python service uses <a href="https://fastapi.tiangolo.com/">FastAPI</a>, <a href="https://github.com/jsvine/pdfplumber">pdfplumber</a> and <a href="https://pypi.org/project/PyPDF2/">PyPDF2</a>. Scanned pages use <a href="https://pypi.org/project/rapidocr-onnxruntime/1.2.3/">RapidOCR and bundled PP-OCR models</a> with <a href="https://github.com/pypdfium2-team/pypdfium2">pypdfium2</a> when available.</p>
        <p><a href="https://www.reportlab.com/">ReportLab</a> and <a href="https://harfbuzz.github.io/">HarfBuzz</a> support PDF layout. Noto fonts are provided by the Noto Project Authors under the SIL Open Font License 1.1. Read the notices for <a href="/fonts/OFL.txt">Noto Sans</a> and <a href="/fonts/OFL-Devanagari.txt">Noto Sans Devanagari</a>. The Devanagari font is a regular-weight instance of the variable font.</p>
        <p>Self-hosted review uses <a href="https://ollama.com/">Ollama</a> with <a href="https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/">Google Gemma 4 E4B</a> by default. Gemma 4 is licensed under <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache 2.0</a>.</p>
      </section>
      <section>
        <h2>Interface software</h2>
        <div className="theme-panel divide-y divide-slate-200 px-5">
          {licences.map(({ name, text }) => (
            <details key={name}>
              <DisclosureSummary className="py-3">{name}</DisclosureSummary>
              <pre className="whitespace-pre-wrap pb-4 font-sans text-sm leading-6">{text}</pre>
            </details>
          ))}
        </div>
      </section>
    </PolicyPage>
  )
}
