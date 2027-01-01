import Link from 'next/link'
import { PolicyPage } from '@/components/policy-page'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Privacy and AI | CareerLens' }

export default function PrivacyPage() {
  const candidate = process.env.PRIVACY_CONTACT_EMAIL?.trim() || ''
  const email = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+$/i.test(candidate) ? candidate : ''
  const contactName = process.env.PRIVACY_CONTACT_NAME?.trim()
  const hosted = process.env.CAREERLENS_PUBLIC === 'true'

  return (
    <PolicyPage path="/privacy">
      <section className="theme-panel p-5">
        <h2>Before you share a document</h2>
        <p>CareerLens is a free résumé tool operated from India. Use a fictional example or a document you have permission to share. Remove unnecessary contact details, government IDs, banking and health information, references and confidential employer material first.</p>
        <p>Read the <Link href="/terms">terms of use</Link> or <a href="#contact">contact the operator</a> before submitting personal information.</p>
      </section>
      <section>
        <h2>What the server receives</h2>
        <p>When you submit a résumé and job description, the server reads their contents, including any personal details you leave in them. It compares skills and qualifications, identifies supporting passages, checks your edits and produces the files you request. These actions can send the text, edits and layout choices back to the server.</p>
        <p>PDF extraction may use automatic optical character recognition (OCR) on scanned pages. {hosted
          ? 'Upload an unlocked copy. Never include a password in your document or message.'
          : 'If you supply a PDF password in this private workspace, the server uses it for extraction.'}</p>
        <p>Job and role searches send keywords to CareerLens. The server filters job feeds and occupation records. Career suggestions use résumé text and selected roles. Salary comparisons use the offer or job text, experience, city, compensation basis and selected or imported benchmark.</p>
      </section>
      <section>
        <h2>Who processes your information</h2>
        <p>The CareerLens server runs document analysis and OCR. One confirmation starts review and rewriting together. You can skip AI or use a self-hosted model with the full text. If you choose masked Gemini, this server masks both texts before sending them to Google and restores details in verified quotes and edits here. The original documents and replacement map stay on this server during this step. Qwen processes the originals if Gemini fails.</p>
        <p>Masking can miss identifiers in bullet points, references and scanned text. Choose self-hosted AI or evidence only if in doubt. Check both previews and never authorize personal, sensitive or confidential information. Google may use submissions to improve its services, including through human review. Clearing your session cannot recall sent data. The separate demo and tips use fixed content. General writing patterns run on this server. When job feeds are enabled, CareerLens filters listings on the server without sending your search or résumé to the boards. Following external links opens services with their own policies. <Link href="/ai-transparency">Learn how AI works</Link>.</p>
        <p>Hosting and network providers may process connection details, including IP address, request path, timing and device information, and may handle request content where they terminate encrypted connections. Processing locations may include countries outside India. Hosting locations, backup practices and provider retention periods are pending confirmation for the public preview.</p>
      </section>
      <section>
        <h2>Storage and retention</h2>
        <p>Your work stays in the open tab without a saved résumé history. CareerLens keeps documents out of browser cookies and local storage. Clearing or reloading resets the workspace. You control copies you download, print or email.</p>
        <p>The server uses memory for analysis and export. Larger uploads can use temporary files that close after extraction. Server memory, browser memory and AI caches can retain content while resources are released.</p>
        <p>Operational logs may include times, request paths, statuses, errors and processing durations. The hosted application limits requests using short-lived network and permission-session counters. Avoid putting personal details in search terms. Support correspondence stays in the receiving mailbox under its own retention settings.</p>
      </section>
      <section>
        <h2>Permission and withdrawal</h2>
        {hosted && <p>Document processing requires adult confirmation and permission. The server keeps a temporary permission record in memory for this tab, including the notice version. Permission expires after 30 minutes. Use Analyze to renew it.</p>}
        <p>Cancel before sending or select <strong>Clear session</strong> to withdraw permission for future requests from this tab. {hosted && 'The browser requests withdrawal from the server. If that request fails, the permission expires automatically. '}Closing or reloading the tab clears the browser’s permission. Requests already sent may finish.</p>
      </section>
      <section id="contact" className="theme-panel scroll-mt-6 p-5">
        <h2>Privacy contact and complaints</h2>
        {email ? (
          <p>For privacy questions, complaints or security reports, contact {contactName ? <strong>{contactName}</strong> : 'the CareerLens operator'} at <a href={`mailto:${email}`}>{email}</a>.</p>
        ) : (
          <p role="status">The privacy contact is not configured yet. Public launch is pending a monitored contact address. Please use fictional examples until it is available.</p>
        )}
        <p>For access, correction, deletion or withdrawal requests, describe the action you want, the approximate time and time zone, and the feature used. The operator may need to verify the request and may be unable to recover temporary work once cleared.</p>
        <p>For a security concern, report what happened and where. Omit résumés, passwords, access tokens and other people’s data. If someone else’s information appears, stop using the affected feature and report it privately.</p>
      </section>
    </PolicyPage>
  )
}
