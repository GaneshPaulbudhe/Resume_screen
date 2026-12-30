import Link from 'next/link'
import { PolicyPage } from '@/components/policy-page'

export const metadata = { title: 'Terms of use | CareerLens' }

export default function TermsPage() {
  return (
    <PolicyPage path="/terms">
      <section>
        <h2>Using the preview</h2>
        <p>CareerLens is a free tool for reviewing and improving your own résumé. You must be at least 18 to submit personal documents. Use a built-in fictional example to explore the workflow without sharing personal information.</p>
        <p>Use the results for your own career planning. Do not use CareerLens to make automated hiring, rejection or other employment decisions about another person.</p>
      </section>
      <section>
        <h2>Your documents and permissions</h2>
        <p>You retain your rights in your material. By submitting it, you give the operator permission to process it for the features you request, as described in <Link href="/privacy">Privacy and AI</Link>. You can decline optional AI processing and clear the session.</p>
        <p>Only submit content you have authority to use. Remove confidential employer or client information and other people’s personal details. Review the original terms of any job listing or benchmark before using it.</p>
      </section>
      <section>
        <h2>Review your results</h2>
        <p>Check extracted text, proposed wording, numbers, dates, responsibilities and the final export against your records. You decide which edits to accept and are responsible for the claims you submit to employers.</p>
        <p>Scores, AI suggestions, salary comparisons and career ideas are estimates or guidance. Employers set their own selection criteria. CareerLens cannot guarantee an interview, an offer, a salary or acceptance by a screening system. <Link href="/ai-transparency">Review the limitations</Link>.</p>
      </section>
      <section>
        <h2>Fair use and availability</h2>
        <p>Keep access within the displayed limits. Do not upload malicious files, attempt to access another person’s work, evade usage controls, bulk harvest listings or disrupt the service. The operator may limit or suspend access to address abuse, outages or maintenance.</p>
        <p>Features depend on service capacity and external providers. Download your work before leaving. The preview can change or close and temporary sessions may be lost.</p>
      </section>
      <section>
        <h2>Changes and concerns</h2>
        <p>The date above identifies this version. Review updated terms before submitting new material. Raise questions or disputes with the <Link href="/privacy#contact">CareerLens contact</Link> in India. Your rights under applicable law remain available.</p>
      </section>
    </PolicyPage>
  )
}
