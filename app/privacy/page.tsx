import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function PrivacyPage() {
  const candidate = process.env.PRIVACY_CONTACT_EMAIL?.trim() || ''
  const email = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+$/i.test(candidate) ? candidate : ''
  const contactName = process.env.PRIVACY_CONTACT_NAME?.trim()
  return <main className="mx-auto max-w-3xl space-y-7 px-5 py-12">
    <Link href="/" className="text-sm underline">Back to CareerLens</Link>
    <h1 className="theme-page-title text-3xl">Privacy and AI</h1>
    <section className="space-y-2">
      <h2 className="text-xl font-medium">Your documents</h2>
      <p>CareerLens processes your résumé and job description on its server for skill matching, evidence checks, editing and exports. PDF extraction may use automatic OCR. A supplied PDF password is used for extraction. Share only documents you are allowed to use; remove unnecessary personal or sensitive information before uploading.</p>
      <p>The app keeps work in the open browser tab and has no saved résumé history or account database. It does not save documents to browser local storage or cookies. Clear the session or reload to reset the tab. Downloaded files remain on your device until you delete them.</p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-medium">Optional AI review and rewriting</h2>
      <p>Each review or rewrite request asks for confirmation before sending résumé and job-description text to CareerLens’s self-hosted AI service. Real documents are not sent to Google Gemini. AI is optional for analysis, editing and downloads. Feedback can be inaccurate; review the source and any changes before exporting.</p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-medium">Google Gemini</h2>
      <p>The fictional AI demo sends a built-in sample to Google. General writing tips send a fixed topic. Both exclude your uploads, job description, edits and passwords. Google handles sample and tip requests under its own terms.</p>
      <a href="https://ai.google.dev/gemini-api/terms" className="underline">Google Gemini API terms</a>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-medium">Temporary processing and service logs</h2>
      <p>Requests, extracted text and generated files use server memory. Larger uploads may use temporary files. The supplied hosted Docker configuration keeps upload temporary files and frontend caches in memory-backed filesystems, without a document-history volume. Temporary uploads are closed after extraction. This is not a promise of immediate memory erasure: active requests, AI prompt caches, operating-system memory and your browser may retain data briefly.</p>
      <p>Diagnostic logs can include timestamps, request paths, status codes, timings and errors. Application code does not intentionally log document bodies, PDF passwords or AI prompts. Logs are separate from document history. Hosting providers and network infrastructure may also process connection data. Actual hosting, log access, backups and retention must be reviewed before public launch.</p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-medium">Your choices</h2>
      <p>You can cancel before sending, skip AI, use fictional examples, or clear your session. Clearing the tab does not recall requests already sent or immediately stop server processing. Do not include a résumé or sensitive details in a privacy enquiry.</p>
    </section>
    <section className="space-y-2" id="contact">
      <h2 className="text-xl font-medium">Privacy contact</h2>
      {email ? <p>For privacy questions, access or correction enquiries, or to report a concern, contact {contactName ? `${contactName}: ` : ''}<a className="underline break-all" href={`mailto:${email}`}>{email}</a>. Include the approximate request time and issue; avoid sending the document itself.</p>
        : <p role="status">The privacy contact is not configured yet. Public launch is pending a monitored contact address.</p>}
    </section>
  </main>
}
