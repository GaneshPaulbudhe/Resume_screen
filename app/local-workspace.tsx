'use client'
import { PdfStudio, defaultAppearance } from '@/components/pdf-studio'
import { RevisionComparison, WordComparison } from './revision-comparison'
import { ThemedSelect } from '@/components/ui/themed-select'
import { pdfProblem } from '../lib/request-errors'
import { useAutomaticFeedback } from '@/components/automatic-feedback'
import { type PrivacySummary, DocumentPrivacyNotice, usePrivacyConfirmation } from '@/components/privacy-confirmation'
import { type SummaryData } from '@/components/match-summaries'
import { ResultsOverview } from '@/components/results-overview'
import { sourceBullet } from '@/lib/results'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { RequestProgress } from '@/components/request-progress'
import dynamic from 'next/dynamic'
import SampleGuide from './sample-guide'
import editDemo from '../data/edit_demo.json'
import JobBoard from './job-board'
const CareerExplorer = dynamic(() => import('./career-explorer'), { loading: () => <RequestProgress label="Opening career explorer…" /> })
const MarketTools = dynamic(() => import('./market-tools'), { loading: () => <RequestProgress label="Opening career tools…" /> })
import EvidenceMatching, {type EvidenceReport} from './evidence-matching'
import SemanticInsights, { type SemanticReport } from './semantic-insights'
import ResearchInsights, { type JDExperiment } from './research-insights'
import LocalInsights, { type LocalReport } from './local-insights'
import Link from 'next/link'
import ClaimEditor, { type TypedEdit } from './claim-editor'
import WritingTips from './writing-tips'
import { AuroraBackground } from '@/components/ui/aurora-background'
import { MetallicButton } from '@/components/ui/metallic-button'
import { LandingIntro } from '@/components/landing-intro'
import { WorkspaceHeader } from '@/components/workspace-header'
import { usePrivateRequests, isCancelled } from '../lib/use-private-requests'
import { Upload, FileText, Target, Brain, BarChart3, Zap, TrendingUp, Shield, CheckCircle, AlertCircle, Activity, Network, Database, Play, Briefcase, Code, Globe, Sparkles, ChevronDown, AlignLeft, PanelsTopLeft, SlidersHorizontal, LockKeyhole } from 'lucide-react'

type SystemStatus = { status: string; authentication_required?: boolean; public?: boolean; ai_demo?: boolean; job_feeds?: boolean; analysis_mode?: string; ml_engine: boolean; local_ai?: { available: boolean; model: string; reason?: string }; semantic_model?: { available: boolean; experimental: boolean; reason?: string }; capabilities?: { ocr: boolean; semantic_evidence_retrieval: boolean; job_wording_experiment: boolean; t5_rewrite_experiment: boolean } } | null
type Analysis = { atsScore: number | null; atsFeedback: string; techFeedback: string; hrFeedback: string; skillGaps: string[]; recommendations: string[] } | null
type GraphNode = { id: string; type: string; weight: number }
type GraphEdge = { source: string; target: string; weight: number }
type GraphData = { resume_graph: { nodes: GraphNode[]; edges: GraphEdge[] }; jd_graph: { nodes: GraphNode[]; edges: GraphEdge[] } } | null
type DetailedResults = SummaryData & {
  matching?: { graph_similarity: number; skill_overlap: string[]; missing_skills: string[]; match_score: number | null }
  bias_detection?: { bias_detected: boolean; bias_types: string[]; flags: { type: string; phrase: string }[]; note: string }
  graph_analysis?: NonNullable<GraphData>
  skill_evidence?: Record<string, string[]>
  requirements?: { items: Requirement[]; note: string }
  reviewers?: Reviewer[]
  local_review?: LocalReport
  evidence_matching?: EvidenceReport
  jd_experiment?: JDExperiment
  score_explanation?: { method: string; note: string; items: { skill: string; score_without_skill: number; point_change: number }[] }
  semantic_matching?: SemanticReport
} | null
type EditProposal = { id: string; line: number; original: string; proposed: string; evidence: string; reason: string; validation?: { scope?: string } }
type Requirement = { kind: string; requirement: string; priority: string; status: string; evidence: string[]; note: string; job_quote: string }
type Reviewer = { persona: string; method: string; rubric: string; strengths: { statement: string; evidence: string[] }[]; concerns: { statement: string; evidence: string[] }[]; recommendations: string[] }
type Optimization = { method: string; changes: string[]; note: string; rejectedEdit?: { original: string; proposed: string; reason: string }; sourceResume?: string; proposals?: EditProposal[]; templates?: { id: string; label: string }[]; applied_edits?: EditProposal[]; proposalToken?: string } | null
type ReviewedRevision = { resume: string; jobDescription: string; acceptedEdits: string[]; customEdits: TypedEdit[]; template: string; proposalToken: string; confirmResume?: boolean }
type AnalysisResponse = { documentPrivacy?: PrivacySummary; analysis?: Analysis; optimizedResume?: string; detailed_results?: DetailedResults; optimization?: Optimization;
  warnings?: string[]; review_method?: string; comparison?: { before: number | null; after: number | null; delta: number | null };
  reviewedRevision?: ReviewedRevision; detail?: string | { code: string; message: string; resume: string } }

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function GraphViz({ nodes, edges, color }: { nodes: GraphNode[]; edges: GraphEdge[]; color: string }) {
  const W = 400, H = 350
  if (!nodes.length) return <div className="flex items-center justify-center h-40 text-neutral-500 text-sm">No graph data</div>
  const list = nodes.slice(0, 12)
  const positioned = list.map((n, i, arr) => {
    const angle = (2 * Math.PI * i) / arr.length - Math.PI / 2
    const r = arr.length <= 1 ? 0 : 138
    return { ...n, x: W / 2 + r * Math.cos(angle), y: H / 2 + r * Math.sin(angle) }
  })
  const posMap: Record<string, { x: number; y: number }> = {}
  positioned.forEach(n => { posMap[n.id] = { x: n.x, y: n.y } })
  const sc: Record<string, string> = { skill: color, role: '#525252', company: '#a3a3a3' }
  const visibleEdges = edges.filter(e => posMap[e.source] && posMap[e.target]).slice(0, 20)
  return (
    <div className="entity-graph">
    <svg viewBox={`0 0 ${W} ${H}`} className="entity-graph-canvas" role="img" aria-label="Entity connections. Numbered nodes correspond to the full names listed below.">
      {visibleEdges.map((e, i) => {
        const s = posMap[e.source], t = posMap[e.target]
        if (!s || !t) return null
        return <line key={i} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#d4d4d4" strokeWidth={1.5} />
      })}
      {positioned.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={21} fill="white" stroke={sc[n.type] ?? '#d4d4d4'} strokeWidth={2} />
          <text x={n.x} y={n.y+1} textAnchor="middle" dominantBaseline="middle" fontSize={16} fontWeight="600" fill="#171717">{i + 1}</text>
          <title>{i + 1}. {n.id} ({n.type})</title>
        </g>
      ))}
    </svg>
    <ol className="entity-graph-key" aria-label="Graph node names">
      {list.map((n, i) => <li key={n.id} className="entity-graph-key-item">
        <span className="entity-graph-number" style={{ borderColor: sc[n.type] ?? '#d4d4d4' }} aria-hidden="true">{i + 1}</span>
        <span className="entity-graph-name">{n.id}<span className="entity-graph-type">{n.type}</span></span>
      </li>)}
    </ol>
    {(nodes.length > list.length || edges.length > visibleEdges.length) && <p className="text-xs text-neutral-500">Showing {list.length} of {nodes.length} nodes and {visibleEdges.length} of {edges.length} connections.</p>}
    </div>
  )
}

const SAMPLE_DATASETS = {
  editDemo,
  'software_engineer': {
    resume: `John Smith - Senior Software Engineer
john.smith@email.com | github.com/johnsmith | linkedin.com/in/johnsmith

EXPERIENCE
Senior Software Engineer @ TechCorp (2021-Present)
- Built ML pipelines with Python, PyTorch, TensorFlow serving 1M+ predictions/day
- Deployed microservices on AWS using Docker, Kubernetes, and Terraform
- Led team of 5 engineers, improved system latency by 40% and reduced costs by 30%
- Implemented CI/CD pipelines with Jenkins and GitHub Actions

Software Engineer @ StartupXYZ (2019-2021)
- Developed REST APIs with FastAPI and Node.js handling 500K requests/day
- Built recommendation system using collaborative filtering and neural networks
- Worked with PostgreSQL, MongoDB, Redis for data storage and caching

SKILLS
Languages: Python, JavaScript, TypeScript, SQL, Bash
Frameworks: React, Node.js, FastAPI, Django, Flask
ML/AI: PyTorch, TensorFlow, scikit-learn, Pandas, NumPy
Cloud: AWS (EC2, S3, Lambda, RDS), Docker, Kubernetes
Tools: Git, CI/CD, Jenkins, PostgreSQL, MongoDB, Redis

EDUCATION
B.S. Computer Science - University of Technology (2019)
GPA: 3.8/4.0`,
    jd: `Senior ML Engineer - AI Research Team

We are seeking a Senior ML Engineer to join our AI research team and drive the development of next-generation machine learning systems.

REQUIREMENTS
- 5+ years experience in machine learning and deep learning
- Expert-level Python programming with PyTorch and TensorFlow
- Experience with Graph Neural Networks (GNNs) and attention mechanisms
- Strong background in NLP, computer vision, or recommendation systems
- Experience with distributed training and model optimization
- Knowledge of MLOps, model deployment, and monitoring
- Proficiency with Docker, Kubernetes, and cloud platforms (AWS/GCP)
- Experience with large-scale data processing (Spark, Hadoop)

PREFERRED
- PhD in Computer Science, Machine Learning, or related field
- Publications in top-tier ML conferences (NeurIPS, ICML, ICLR)
- Experience with transformer architectures and attention mechanisms
- Knowledge of reinforcement learning and multi-agent systems
- Contributions to open-source ML frameworks

RESPONSIBILITIES
- Design and implement state-of-the-art ML algorithms
- Lead research initiatives and mentor junior engineers
- Collaborate with product teams to deploy ML solutions at scale
- Publish research findings and represent company at conferences

We offer competitive compensation, equity, and the opportunity to work on cutting-edge AI research with world-class team.`
  },
  'data_scientist': {
    resume: `Sarah Johnson - Data Scientist
sarah.j@email.com | Portfolio: sarahjohnson.com

EXPERIENCE
Data Scientist @ DataCorp (2020-Present)
- Built predictive models using XGBoost, Random Forest achieving 92% accuracy
- Performed A/B testing and statistical analysis for product features
- Created dashboards with Tableau and Power BI for executive reporting
- Analyzed customer behavior data using SQL, Python, and R

Junior Data Analyst @ Analytics Inc (2018-2020)
- Cleaned and processed large datasets using Pandas and SQL
- Built regression models for sales forecasting
- Automated reporting workflows with Python scripts

SKILLS
Python, R, SQL, Excel, Tableau, Power BI
Machine Learning, Statistics, A/B Testing
Pandas, NumPy, scikit-learn, XGBoost
PostgreSQL, MySQL, BigQuery

EDUCATION
M.S. Data Science - State University (2018)
B.S. Statistics - State University (2016)`,
    jd: `Senior Data Scientist - Product Analytics

REQUIREMENTS
- 4+ years experience in data science and analytics
- Strong Python and SQL skills
- Experience with statistical modeling and A/B testing
- Machine learning experience (classification, regression, clustering)
- Data visualization with Tableau or similar tools
- Experience with cloud data warehouses (BigQuery, Snowflake, Redshift)

PREFERRED
- Experience with causal inference and experimentation
- Knowledge of deep learning frameworks
- Product analytics experience

RESPONSIBILITIES
- Build predictive models to drive product decisions
- Design and analyze A/B tests
- Create dashboards and reports for stakeholders
- Collaborate with product and engineering teams`
  },
  'devops_engineer': {
    resume: `Mike Chen - DevOps Engineer
mike.chen@email.com | github.com/mikechen

EXPERIENCE
DevOps Engineer @ CloudTech (2020-Present)
- Managed Kubernetes clusters serving 100+ microservices
- Implemented Infrastructure as Code using Terraform and Ansible
- Built CI/CD pipelines with Jenkins, GitLab CI, and ArgoCD
- Reduced deployment time by 60% through automation
- Monitored systems with Prometheus, Grafana, and ELK stack

Systems Administrator @ HostingCo (2018-2020)
- Managed Linux servers and networking infrastructure
- Automated tasks with Bash and Python scripts
- Implemented backup and disaster recovery procedures

SKILLS
Cloud: AWS, GCP, Azure
Containers: Docker, Kubernetes, Helm
IaC: Terraform, Ansible, CloudFormation
CI/CD: Jenkins, GitLab CI, GitHub Actions, ArgoCD
Monitoring: Prometheus, Grafana, ELK, Datadog
Languages: Python, Bash, Go

EDUCATION
B.S. Information Technology (2018)`,
    jd: `Senior DevOps Engineer - Platform Team

REQUIREMENTS
- 5+ years DevOps/SRE experience
- Expert with Kubernetes and Docker
- Strong Infrastructure as Code skills (Terraform, Ansible)
- CI/CD pipeline design and implementation
- Cloud platforms (AWS, GCP, or Azure)
- Monitoring and observability (Prometheus, Grafana)
- Scripting with Python, Bash, or Go

PREFERRED
- Experience with service mesh (Istio, Linkerd)
- GitOps workflows (ArgoCD, Flux)
- Security best practices and compliance

RESPONSIBILITIES
- Design and maintain Kubernetes infrastructure
- Build automated deployment pipelines
- Implement monitoring and alerting systems
- Optimize cloud costs and performance
- Mentor junior engineers`
  },
}

export default function CareerLens({ publicDeployment = false }: { publicDeployment?: boolean }) {
  const [resume, setResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [analyzedJob, setAnalyzedJob] = useState('')
  const [analysis, setAnalysis] = useState<Analysis>(null)
  const [optimizedResume, setOptimizedResume] = useState('')
  const [transfer, setTransfer] = useState('')
  const [optionalError, setOptionalError] = useState('')
  const [optionalBusy, setOptionalBusy] = useState(false)
  const optionalRequests = usePrivateRequests()
  const [loading, setLoading] = useState(false)
  const [uploadMode, setUploadMode] = useState<'text' | 'pdf'>('text')
  const [graphData, setGraphData] = useState<GraphData>(null)
  const [systemStatus, setSystemStatus] = useState<SystemStatus>(null)
  const [detailedResults, setDetailedResults] = useState<DetailedResults>(null)
  const [activeTab, setActiveTab] = useState<'input' | 'results' | 'graphs' | 'optimize'>('input')
  const [visited, setVisited] = useState(new Set(['input']))
  const [navigationRevision, setNavigationRevision] = useState(0)
  const editor = useRef<(line: number | null) => void>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [editing, setEditing] = useState(false)
  const [choice, setChoice] = useState('manual')
  const [dismissed, setDismissed] = useState<string[]>([])
  const editPanel = useRef<HTMLDialogElement>(null)
  const destination = useRef<{line: number | null} | null>(null)
  const resultsOrigin = useRef<HTMLElement | null>(null)
  const positions = useRef<Record<string, number>>({})
  const nextPosition = useRef<number | null>(null)
  const navigate = (tab: typeof activeTab, fresh = false) => {
    positions.current[activeTab] = window.scrollY
    nextPosition.current = fresh ? 0 : positions.current[tab] ?? 0
    setVisited(old => new Set([...old, tab])); setActiveTab(tab)
    setNavigationRevision(old => old + 1)
  }
  useLayoutEffect(() => {
    if (nextPosition.current === null) return
    window.scrollTo({ top: nextPosition.current, behavior: 'instant' })
    nextPosition.current = null
    document.getElementById('workspace-main')?.focus({preventScroll:true})
  }, [activeTab, navigationRevision])
  useLayoutEffect(() => {
    const panel = editPanel.current
    if (!panel || !editing || activeTab !== 'results') return
    const mobile = matchMedia('(max-width: 899px)')
    const show = () => {
      panel.close()
      if (mobile.matches) panel.showModal()
      else panel.show()
      panel.scrollTop = 0
      if (destination.current) {
        editor.current?.(destination.current.line)
        destination.current = null
      } else if (!mobile.matches) document.getElementById('edit-switch')?.scrollIntoView({block:'start'})
    }
    show()
    mobile.addEventListener('change', show)
    return () => { mobile.removeEventListener('change', show); panel.close() }
  }, [editing, activeTab, navigationRevision, sessionKey])

  const [selectedSample, setSelectedSample] = useState('')
  const [guideDismissed, setGuideDismissed] = useState(false)
  const guided = !guideDismissed && selectedSample === 'editDemo' && uploadMode === 'text' &&
    resume === editDemo.resume && jobDescription === editDemo.jd
  const [showSampleMenu, setShowSampleMenu] = useState(false)
  const [error, setError] = useState('')
  const [warnings, setWarnings] = useState<string[]>([])
  const [optimization, setOptimization] = useState<Optimization>(null)
  const [reviewMethod, setReviewMethod] = useState('Rule_Based')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [accessToken, setAccessToken] = useState('')
  const authHeaders: Record<string, string> = accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
  const [useSemantic, setUseSemantic] = useState(false)
  const [useResearch, setUseResearch] = useState(false)
  const [useEvidence, setUseEvidence] = useState(false)
  const [rewriteEngine, setRewriteEngine] = useState('gemma')
  const [pdfPassword, setPdfPassword] = useState('')
  const [acceptedEdits, setAcceptedEdits] = useState<string[]>([])
  const [template, setTemplate] = useState('original')
  const [editLoading, setEditLoading] = useState(false)
  const [proposalLoading, setProposalLoading] = useState(false)
  const [sourceDraft, setSourceDraft] = useState('')
  const [proposalNote, setProposalNote] = useState('')
  const [advisoryEdits, setAdvisoryEdits] = useState<EditProposal[]>([])
  const [comparison, setComparison] = useState<{ before: number | null; after: number | null; delta: number | null } | null>(null)
  const [inputReview, setInputReview] = useState<{ message: string; resume: string } | null>(null)
  const [confirmedResume, setConfirmedResume] = useState(false)
  const [aiReviewStale, setAiReviewStale] = useState(false)
  const [customEdits, setCustomEdits] = useState<TypedEdit[]>([])
  const [reviewedRevision, setReviewedRevision] = useState<ReviewedRevision | null>(null)

  const baselineOnly = useRef(false)
  const [notice, setNotice] = useState('')
  const requests = usePrivateRequests()
  const aiRequests = usePrivateRequests()
  const privacy = usePrivacyConfirmation(publicDeployment)
  const automatic = useAutomaticFeedback(privacy)
  const statusRequests = usePrivateRequests()
  const options = {
    useSemantic: !publicDeployment && useSemantic && !!systemStatus?.semantic_model?.available,
    useResearch: !publicDeployment && useResearch && !!systemStatus?.capabilities?.job_wording_experiment,
    useEvidence: !publicDeployment && useEvidence && !!systemStatus?.capabilities?.semantic_evidence_retrieval,
  }
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    checkStatus()
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload() }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const checkStatus = async () => {
    try {
      const { response, data } = await statusRequests.json<NonNullable<SystemStatus>>('/health', {}, 15000)
      if (!response.ok) throw new Error('Backend unavailable')
      setSystemStatus(data)
    } catch (e) { if (!isCancelled(e)) setSystemStatus({ status: 'offline', ml_engine: false }) }
  }
  const stopAI = () => {
    aiRequests.cancel()
    automatic.reset()
    setProposalLoading(false)
  }
  const discardFile = () => {
    setSelectedFile(null)
    setPdfPassword('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }
  const cancelPending = () => {
    stopAI()
    privacy.cancel()
    requests.cancel(); optionalRequests.cancel(); setOptionalBusy(false); setEditLoading(false)
  }
  const [draftPending, setDraftPending] = useState(false)
  const closeEditor = () => {
    setEditing(false)
    requestAnimationFrame(() => {
      const origin = resultsOrigin.current
      const target = origin?.isConnected ? origin : document.querySelector<HTMLButtonElement>('#edit-switch button')
      target?.focus({preventScroll:true})
      target?.scrollIntoView({block:'center'})
      resultsOrigin.current = null
    })
  }
  const showEdits = (id: string) => {
    if (!editing) resultsOrigin.current = document.activeElement as HTMLElement
    setChoice(id)
    setEditing(true)
    if (activeTab !== 'results') navigate('results')
    else setNavigationRevision(old => old + 1)
  }
  const openEditor = (quotes: string[]) => {
    const line = sourceBullet(optimization?.sourceResume ?? '', quotes)
    destination.current = { line: draftPending ? null : line }
    setNotice(draftPending ? 'Your draft is preserved. Check it before selecting another passage.' :
      !line && quotes.length ? 'No unique source bullet matched. Select the passage to review.' : '')
    showEdits('manual')
  }
  const invalidateFeedback = (pending: boolean) => {
    setDraftPending(pending)
    // Drafts do not change the analyzed revision. Keep its suggestions running.
    aiRequests.cancel()
    setProposalLoading(false)
    if (detailedResults?.local_review) setAiReviewStale(true)
  }
  const clearResults = () => {
    setEditing(false); setDismissed([]); setChoice("manual")
    baselineOnly.current = false
    resultsOrigin.current = null
    destination.current = null
    setOptionalError('')
    setDraftPending(false); setSessionKey(key => key + 1)
    cancelPending(); setLoading(false); setError(''); setWarnings([]); setAnalysis(null); setOptimizedResume('')
    setDetailedResults(null); setGraphData(null); setOptimization(null); setReviewedRevision(null)
    setAcceptedEdits([]); setCustomEdits([]); setTemplate('original'); setComparison(null); setProposalNote(''); setAdvisoryEdits([]); setSourceDraft('')
    setInputReview(null); setConfirmedResume(false); setAiReviewStale(false); setNotice('')
  }
  const [appearance, setAppearance] = useState(defaultAppearance)
  const clearSession = () => {
    setAppearance(defaultAppearance)
    privacy.withdraw()
    clearResults(); setResume(''); setJobDescription(''); setAnalyzedJob(''); setSelectedFile(null); setPdfPassword('')
    setAccessToken(''); setSelectedSample(''); setShowSampleMenu(false); setUploadMode('text'); positions.current = {}; setVisited(new Set(['input'])); navigate('input', true)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setNotice('Session cleared. Inputs, edits and results have been removed from this page.')
  }
  const loadSample = (key: string) => {
    const sample = SAMPLE_DATASETS[key as keyof typeof SAMPLE_DATASETS]
    if (!sample) return
    clearResults(); setGuideDismissed(false); setPdfPassword('')
    setResume(sample.resume); setJobDescription(sample.jd); setSelectedSample(key); setShowSampleMenu(false); setUploadMode('text'); setSelectedFile(null)
    if (key === 'editDemo') { setUseSemantic(false); setUseEvidence(false); setUseResearch(false) }
  }
  const openWorkspace = (withSample = false) => {
    if (withSample) loadSample('editDemo')
    requestAnimationFrame(() => {
      const workspace = document.getElementById('resume-workspace')
      const guide = withSample && workspace?.querySelector('aside[aria-label="Sample walkthrough"]')
      ;(guide || workspace)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      const input = workspace?.querySelector<HTMLTextAreaElement>('[aria-label="Resume text"]')
      ;(input ?? workspace)?.focus({ preventScroll: true })
    })
  }
  const startAnalysis = () => { cancelPending(); setError(''); setNotice(''); setLoading(true); setTransfer('Checking skill coverage and qualification evidence…'); navigate('results', true) }
  const applyData = (response: Response, data: AnalysisResponse, replacementJob?: string) => {
    if (typeof data?.detail === 'object' && data.detail.code === 'review_resume_input') {
      setInputReview(data.detail); setSourceDraft(data.detail.resume); navigate('results', true); return false
    }
    if (!response.ok) throw new Error(typeof data?.detail === 'string' ? data.detail : `Analysis failed (${response.status}). Check inputs or retry.`)
    if (!data?.analysis || !data.optimizedResume?.trim() || !data.reviewedRevision?.resume?.trim() ||
        !Array.isArray(data.reviewedRevision.acceptedEdits) || !Array.isArray(data.reviewedRevision.customEdits) ||
        !data.optimization?.sourceResume?.trim()) throw new Error('The backend returned an incomplete result.')
    if (replacementJob !== undefined) {
      clearResults()
      setAnalyzedJob(replacementJob)
      if (uploadMode === 'pdf' || data.reviewedRevision.resume !== editDemo.resume) setSelectedSample('')
      setResume(data.reviewedRevision.resume)
      setUploadMode('text')
      discardFile()
    }
    baselineOnly.current = !Object.values(options).some(Boolean)
    setAnalysis(data.analysis); setOptimizedResume(data.optimizedResume); setDetailedResults(data.detailed_results ?? null)
    setGraphData(data.detailed_results?.graph_analysis ?? null); setOptimization(data.optimization ?? null)
    setWarnings(data.warnings ?? []); setReviewMethod(data.review_method ?? 'Rule_Based'); setComparison(data.comparison ?? null)
    setSourceDraft(data.optimization?.sourceResume ?? ''); setReviewedRevision(data.reviewedRevision)
    return true
  }
  const showError = (e: unknown, fallback: string) => {
    if (isCancelled(e)) return
    setError(e instanceof Error ? e.message : fallback)
    requestAnimationFrame(() => document.getElementById('workspace-error')?.focus())
  }
  const enrich = (data: AnalysisResponse, job: string, sample = false) => {
    const source = data.reviewedRevision!.resume
    void runOptional(source, job)
    if (publicDeployment && !data.documentPrivacy?.maskedToken && systemStatus && !(sample && systemStatus.ai_demo) && !systemStatus.local_ai?.available) {
      setNotice('AI is unavailable. Evidence checks and writing suggestions are ready.')
      return
    }
    void automatic.run({
      resume: source, job, sample: sample && systemStatus?.ai_demo !== false, preview: data.documentPrivacy, auth: authHeaders,
      review: report => {
        setDetailedResults(current => current ? { ...current, local_review: report, reviewers: report.reviewers } : current)
        setReviewMethod('AI')
        setAiReviewStale(false)
      },
      rewrite: (batch, fixture) => {
        // Keep existing IDs and pending selections. Demo edits may only match a validated source transformation.
        setOptimization(current => {
          if (!current || current.sourceResume !== source) return current
          const proposals = [...current.proposals ?? []]
          for (const item of batch.proposals) {
            const match = proposals.find(p => p.line === item.line && p.original === item.original && p.proposed === item.proposed)
            if (match) proposals[proposals.indexOf(match)] = { ...match, reason: item.reason || match.reason }
            else if (!fixture && batch.proposalToken) proposals.push(item)
          }
          return { ...current, proposals, proposalToken: batch.proposalToken || current.proposalToken }
        })
        setAdvisoryEdits(batch.advisory ?? [])
        setProposalNote(batch.note ?? '')
      },
    })
  }
  const runOptional = async (source: string, target: string) => {
    if (!Object.values(options).some(Boolean)) return
    setOptionalError(''); optionalRequests.cancel(); setOptionalBusy(true)
    const version = optionalRequests.version.current
    try {
      const { response, data } = await optionalRequests.json<AnalysisResponse>('/api/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders, ...privacy.headers() },
        body: JSON.stringify({ resume: source, jobDescription: target, ...options, useAI: false }) }, 180000)
      if (!response.ok) throw new Error('Optional checks failed. Baseline results remain available.')
      setDetailedResults(current => current ? { ...current, evidence_matching: data.detailed_results?.evidence_matching,
        jd_experiment: data.detailed_results?.jd_experiment, semantic_matching: data.detailed_results?.semantic_matching } : current)
    } catch (e) { if (!isCancelled(e)) setOptionalError(e instanceof Error ? e.message : 'Optional checks unavailable. Baseline results remain available.') }
    finally { if (version === optionalRequests.version.current) setOptionalBusy(false) }
  }
  const runAnalysis = async () => {
    if (!privacy.accepted()) {
      const version = requests.version.current
      if (!await privacy.confirm('process') || version !== requests.version.current) {
        if (version === requests.version.current && uploadMode === 'pdf') discardFile()
        return
      }
    }
    if (uploadMode === 'pdf') { if (selectedFile && jobDescription.trim()) await runPDF(selectedFile); return }
    if (!resume.trim() || !jobDescription.trim()) return
    // Reopen only the current successful baseline. Never retain a second copy of the inputs.
    if (analysis && !systemStatus?.ai_demo && !systemStatus?.local_ai?.available && baselineOnly.current && !Object.values(options).some(Boolean) &&
        !inputReview && !error && !loading && !editLoading && reviewedRevision &&
        reviewedRevision.resume === resume && analyzedJob === jobDescription &&
        !reviewedRevision.acceptedEdits.length && !reviewedRevision.customEdits.length &&
        reviewedRevision.template === 'original') {
      navigate('results', true)
      return
    }
    const target = jobDescription
    startAnalysis(); const version = requests.version.current
    try {
      const { response, data } = await requests.json<AnalysisResponse>('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders, ...privacy.headers() },
        body: JSON.stringify({ resume, jobDescription: target, useSemantic: false, useResearch: false, useEvidence: false, useAI: false }) }, 90000)
      if (applyData(response, data, target)) enrich(data, target, selectedSample === 'editDemo')
    } catch (e) { showError(e, 'Analysis failed') } finally { if (version === requests.version.current) setLoading(false) }
  }
  const runPDF = async (file: File) => {
    const target = jobDescription
    startAnalysis(); const version = requests.version.current
    try {
      const form = new FormData(); form.append('file', file); form.append('jobDescription', target)
      form.append('useAI', 'false'); form.append('useSemantic', 'false'); form.append('useResearch', 'false')
      form.append('useEvidence', 'false')
      if (!publicDeployment) form.append('pdfPassword', pdfPassword)
      setPdfPassword('')
      const { response, data } = await requests.upload<AnalysisResponse>('/api/analyze-pdf', form, { ...authHeaders, ...privacy.headers() }, (sent, total) => setTransfer(total && sent < total ? `Uploading PDF · ${Math.round(sent / total * 100)}%` : 'Upload sent. Extracting text and checking evidence…'))
      if (applyData(response, data, target)) enrich(data, target)
    } catch (e) { showError(e, 'PDF analysis failed') } finally {
      if (version === requests.version.current) { discardFile(); setLoading(false) }
    }
  }
  const previewEdits = async (typed = customEdits, selected = acceptedEdits, order = template, token = optimization?.proposalToken) => {
    if (!optimization?.sourceResume) return
    cancelPending(); setEditLoading(true); setError(''); const version = requests.version.current
    const wasAI = reviewMethod === 'AI' || reviewMethod === 'Local_Ollama'
    try {
      const { response, data } = await requests.json<AnalysisResponse>('/api/optimize-preview', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders, ...privacy.headers() },
        body: JSON.stringify({ useSemantic: false, useResearch: false, useEvidence: false, useAI: false, resume: optimization.sourceResume, jobDescription: analyzedJob, acceptedEdits: selected, customEdits: typed, template: order,
          confirmResume: confirmedResume, proposalToken: token ?? '' }) }, 90000)
      if (applyData(response, data)) {
        requestAnimationFrame(() => {
          const comparison = document.getElementById('reviewed-comparison')
          if (comparison?.getClientRects().length) {
            comparison.focus({ preventScroll: true })
            comparison.scrollIntoView({ block: 'start' })
          }
        })
        if (activeTab === 'results') setChoice('history')
        setDraftPending(false); setSessionKey(key => key + 1); setCustomEdits(typed); setAcceptedEdits(selected); setTemplate(order); setAiReviewStale(wasAI); setNotice('Selected changes applied and reanalyzed. The preview and exports use this reviewed revision.'); void runOptional(data.reviewedRevision!.resume, analyzedJob) }
    } catch (e) { showError(e, 'Edit preview failed') } finally { if (version === requests.version.current) setEditLoading(false) }
  }
  const acceptTypedEdit = (edit: TypedEdit) => {
    const selected = acceptedEdits.filter(id => optimization?.proposals?.find(p => p.id === id)?.line !== edit.line)
    void previewEdits([...customEdits.filter(item => item.line !== edit.line), edit], selected)
  }
  const generateLocalEdits = async () => {
    if (!optimization?.sourceResume) return
    if (automatic.busy || proposalLoading || editLoading || loading) return
    const permissionVersion = aiRequests.version.current
    if (!await privacy.confirm('rewrite') || permissionVersion !== aiRequests.version.current) return
    setNotice(''); setProposalLoading(true); setError(''); setProposalNote(''); setAdvisoryEdits([]); const version = aiRequests.version.current
    try {
      const { response, data } = await aiRequests.json<{ proposals: EditProposal[]; advisory?: EditProposal[]; proposalToken: string; note: string; rejected: number; detail?: string }>('/api/rewrite-proposals', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders, ...privacy.headers(), 'X-CareerLens-Action': 'rewrite' }, body: JSON.stringify({ resume: optimization.sourceResume, jobDescription: analyzedJob,
          engine: systemStatus?.capabilities?.t5_rewrite_experiment ? rewriteEngine : 'gemma' }) }, 630000)
      if (!response.ok || !Array.isArray(data?.proposals)) throw new Error(data?.detail || 'AI suggestions unavailable')
      setOptimization(current => current ? { ...current, proposals: data.proposals, proposalToken: data.proposalToken } : current)
      setAdvisoryEdits(data.advisory ?? []); setAcceptedEdits([]); setProposalNote(`${data.note} Rejected proposals: ${data.rejected}.`)
    } catch (e) { showError(e, 'AI suggestions unavailable') } finally { if (version === aiRequests.version.current) setProposalLoading(false) }
  }
  const reanalyzeSource = async (confirmResume = false) => {
    if (!sourceDraft.trim()) return
    const version = requests.version.current
    if (!privacy.accepted() && (!await privacy.confirm('process') || version !== requests.version.current)) return
    const corrected = sourceDraft, target = jobDescription
    stopAI()
    setTransfer('Checking corrected text…')
    setLoading(true); setError('')
    try {
      const { response, data } = await requests.json<AnalysisResponse>('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders, ...privacy.headers() },
        body: JSON.stringify({ resume: corrected, jobDescription: target, useSemantic: false, useResearch: false, useEvidence: false, useAI: false, confirmResume }) }, 90000)
      if (applyData(response, data, target)) {
        navigate('results', true)
        setConfirmedResume(confirmResume)
        enrich(data, target)
      }
    } catch (e) { showError(e, 'Corrected text analysis failed') } finally { if (version === requests.version.current) setLoading(false) }
  }
  const suggestions = [...(optimization?.proposals ?? []), ...advisoryEdits]
  const firstEdit = suggestions.find(item => !dismissed.includes(item.id) && !acceptedEdits.includes(item.id))?.id ?? 'manual'
  const selectedEdit = suggestions.find(item => item.id === choice)
  const advisory = advisoryEdits.some(item => item.id === choice)
  const applied = reviewedRevision?.acceptedEdits.includes(choice)
  const editWorkspace = <dialog ref={editPanel} aria-label="Résumé edits" className="edit-workspace" onCancel={event => { event.preventDefault(); closeEditor() }}>
    <div className="edit-mobile-back">
      <button onClick={closeEditor}>← Back to Results</button>
      <button className="theme-secondary" onClick={() => { setEditing(false); navigate('optimize', true) }}>Preview résumé</button>
    </div>
    <div className="edit-layout">
      <div className="theme-panel space-y-3 p-5">
        <button className="text-sm text-neutral-600" onClick={closeEditor}>← Findings</button>
        <h3 className="font-semibold">Suggested edits</h3>
        {suggestions.filter(item => !dismissed.includes(item.id)).map(item =>
          <button key={item.id} className="edit-option" aria-pressed={choice === item.id} onClick={() => showEdits(item.id)}>
            <span className="line-clamp-2">{item.proposed}</span>
            <small>Line {item.line}{acceptedEdits.includes(item.id) ? ' · Applied' : ''}</small>
          </button>)}
        {!suggestions.length && <p className="text-sm">{automatic.busy ? 'Checking wording…' : 'No suggestions available. You can edit a bullet below.'}</p>}
        {!!dismissed.length && <button className="text-sm underline" onClick={() => setDismissed([])}>Restore dismissed ({dismissed.length})</button>}
        <button className="edit-option" aria-pressed={choice === 'manual'} onClick={() => showEdits('manual')}>Edit manually{draftPending && ' · Draft'}</button>
        <button className="edit-option" aria-pressed={choice === 'history'} onClick={() => showEdits('history')}>Applied changes ({optimization?.applied_edits?.length ?? 0})</button>
        {(optimization?.proposals?.length ?? 0) > 1 && <button className="edit-option" aria-pressed={choice === 'batch'} onClick={() => showEdits('batch')}>Select multiple edits</button>}
        <button className="edit-option" aria-pressed={choice === 'tips'} onClick={() => showEdits('tips')}>Writing tips and checks</button>
      </div>
      <div className="min-w-0 space-y-4">
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {guided && (choice === 'manual' || choice === 'history') && <SampleGuide step={customEdits.length ? 'export' : 'edit'} dismiss={() => setGuideDismissed(true)} />}
        {selectedEdit && <section className="theme-panel p-5 space-y-5">
          <h3 className="text-xl font-medium">Review wording · Line {selectedEdit.line}</h3>
          <WordComparison original={selectedEdit.original} proposed={selectedEdit.proposed} />
          <p className="text-sm">{selectedEdit.reason}</p>
          <p className="text-sm text-neutral-600">{advisory ? 'Needs human review. Check the wording manually before applying.' : selectedEdit.validation?.scope}</p>
          <div className="flex flex-wrap items-center gap-3">
            {!applied && <button className="theme-secondary" onClick={() => { setDismissed(old => [...old, choice]); setChoice(suggestions.find(item => item.id !== choice && !dismissed.includes(item.id))?.id ?? 'manual') }}>Dismiss</button>}
            <button className="theme-secondary" onClick={() => openEditor([selectedEdit.original])}>Edit manually</button>
            {!advisory && <button className="metallic-button px-5 py-3 text-sm disabled:opacity-40" disabled={draftPending || loading || editLoading || customEdits.some(item => item.line === selectedEdit.line)}
              onClick={() => { const others = acceptedEdits.filter(id => optimization?.proposals?.find(item => item.id === id)?.line !== selectedEdit.line)
                void previewEdits(customEdits, applied ? others : [...others, choice]) }}>{applied ? 'Undo edit' : 'Apply edit'}</button>}
          </div>
        </section>}
        {draftPending && choice !== 'manual' && <p className="text-sm">Finish your draft in Edit manually before applying another change.</p>}
        {choice === 'batch' && <>
              <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-4">
                <h3 id="review-proposals" className="font-medium scroll-mt-28">Review Proposed Changes</h3>
                {automatic.busy && <p role="status" className="text-sm text-neutral-600">AI is still checking your résumé. New suggestions will appear here.</p>}
                {!!optimization?.proposals?.length && <p className="text-sm text-neutral-600">Select the changes you want, then apply them to update your résumé. Unchecked lines stay as written.</p>}
                {optimization?.proposals?.length ? optimization.proposals.map(edit => {
                  const hasTyped = customEdits.some(item => item.line === edit.line)
                  const selected = acceptedEdits.includes(edit.id)
                  return <div key={edit.id} className="border-t border-neutral-100 pt-4 space-y-3">
                    <label className="flex items-start gap-3 text-sm">
                      <input type="checkbox" disabled={draftPending || editLoading || loading || hasTyped} checked={selected}
                        onChange={e => {
                          const otherLines = acceptedEdits.filter(id => optimization.proposals?.find(item => item.id === id)?.line !== edit.line)
                          setAcceptedEdits(e.target.checked ? [...otherLines, edit.id] : otherLines)
                        }} />
                      <span>{edit.reason} · line {edit.line}</span>
                    </label>
                    <WordComparison original={edit.original} proposed={edit.proposed} />
                    {hasTyped ? <p className="text-sm">Undo the typed edit on this line before selecting a suggestion.</p>
                      : edit.validation?.scope && <p className="text-xs text-neutral-600">{edit.validation.scope}</p>}
                  </div>
                }) : <p className="text-sm text-neutral-600">{automatic.busy ? 'No suggestions ready yet.' : advisoryEdits.length ? 'The suggestions below need your review before use.' : 'No wording changes passed the checks. You can still write your own edit below.'}</p>}
                <button disabled={draftPending || editLoading || loading} onClick={() => previewEdits()} className="metallic-button bg-black text-white text-sm px-5 py-3 rounded-md disabled:opacity-40">{editLoading ? 'Applying...' : 'Apply selected changes & reanalyze'}</button>
              </section>
        </>}
        <div hidden={!!selectedEdit || ['history','tips','batch'].includes(choice)}>
              {optimization?.sourceResume && <ClaimEditor ref={editor} guided={guided && !customEdits.length} key={`claim-${sessionKey}`} resume={optimization.sourceResume} job={analyzedJob} headers={() => ({ ...authHeaders, ...privacy.headers() })} disabled={editLoading || loading} onDraftChange={invalidateFeedback} onAccept={acceptTypedEdit} />}
        </div>
        <div hidden={choice !== 'history'} className="space-y-4">
              {reviewedRevision && <RevisionComparison source={reviewedRevision.resume} reviewed={optimizedResume}
                edits={optimization?.applied_edits ?? []} disabled={draftPending || editLoading || loading}
                order={reviewedRevision.template === 'original' ? 'Original section order' : optimization?.templates?.find(item => item.id === reviewedRevision.template)?.label ?? reviewedRevision.template}
                onUndo={edit => previewEdits(customEdits.filter(item => item.line !== edit.line),
                  reviewedRevision.acceptedEdits.filter(id => id !== edit.id), reviewedRevision.template, reviewedRevision.proposalToken)} />}
              {(customEdits.length > 0 || (reviewedRevision?.acceptedEdits.length ?? 0) > 0 || reviewedRevision?.template !== 'original') && <button className="theme-secondary border border-neutral-200 rounded-md px-4 py-2 text-sm disabled:opacity-40" disabled={draftPending || editLoading || loading} onClick={() => previewEdits([], [], 'original')}>Undo all accepted changes</button>}
              <div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5"><h3 className="font-semibold text-sm mb-3">Applied Formatting Changes</h3>{optimization?.changes.length ? optimization.changes.map((change, i) => <p key={i} className="text-sm text-neutral-600">{change}</p>) : <p className="text-sm text-neutral-500">Your input already uses clean spacing and bullet markers.</p>}</div>
        </div>
        <div hidden={choice !== 'tips'} className="space-y-4">
              {(proposalNote || advisoryEdits.length > 0 || (!publicDeployment && systemStatus?.capabilities?.t5_rewrite_experiment)) && <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-3"><h3 className="font-medium">AI Rewrite Suggestions</h3><p className="text-sm text-neutral-500">Review both versions before accepting an edit. <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy and AI</Link></p>
                <div className="theme-form-row">
                  {!publicDeployment && systemStatus?.capabilities?.t5_rewrite_experiment && <label className="theme-form-field text-xs text-neutral-600">Proposal model<ThemedSelect aria-label="Proposal model" value={systemStatus?.capabilities?.t5_rewrite_experiment ? rewriteEngine : 'gemma'} onValueChange={value => { stopAI(); setRewriteEngine(value) }} className="theme-field block border border-neutral-200 p-2 rounded mt-1"><option value="gemma">{systemStatus.local_ai?.model || 'Configured AI model'}</option>{systemStatus?.capabilities?.t5_rewrite_experiment && <option value="t5">Experimental T5 + AI validation</option>}</ThemedSelect></label>}
                  {!publicDeployment && systemStatus?.capabilities?.t5_rewrite_experiment && <button onClick={generateLocalEdits} disabled={automatic.busy || proposalLoading || editLoading || loading || !systemStatus?.local_ai?.available} className="metallic-button bg-black text-white rounded-md px-4 py-2 text-sm disabled:opacity-40">{proposalLoading ? 'Generating and checking facts…' : 'Regenerate with selected model'}</button>}
                </div>
                {proposalNote && <p role="status" className="text-sm text-neutral-600">{proposalNote}</p>}{advisoryEdits.map(edit => <div key={edit.id} className="theme-evidence p-3 text-sm space-y-1"><p className="font-medium">Needs human review</p><WordComparison original={edit.original} proposed={edit.proposed} label="Suggestion" /></div>)}</section>}
              {optimization?.rejectedEdit && (
                <section className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-5">
                  <h3 className="font-medium">Rejected example edit</h3>
                  <WordComparison original={optimization.rejectedEdit.original} proposed={optimization.rejectedEdit.proposed} label="Rejected wording" />
                  <p className="text-sm">{optimization.rejectedEdit.reason} This wording is excluded from downloads.</p>
                </section>
              )}
              {aiReviewStale && <p role="status" className="text-sm text-neutral-600">The earlier AI review used the original wording. Reanalysis uses baseline checks.</p>}
              <WritingTips key={`tips-${sessionKey}`} headers={authHeaders} />
              {comparison && <p role="status" className="text-sm text-neutral-600">Measured skill coverage: {comparison.before ?? 'N/A'} → {comparison.after ?? 'N/A'}; change: {comparison.delta ?? 'N/A'} points. Wording improvements can have zero score change.</p>}
        </div>
      </div>
    </div>
  </dialog>
  const pendingRevision = reviewedRevision && (
    template !== reviewedRevision.template ||
    acceptedEdits.length !== reviewedRevision.acceptedEdits.length ||
    acceptedEdits.some(id => !reviewedRevision.acceptedEdits.includes(id))
  )
  const countWords = (value: string) => value.trim() ? value.trim().split(/\s+/u).length : 0
  const isOnline = systemStatus?.status === 'healthy'
  const sampleLabels: Record<string, string> = {
    editDemo: 'SQL reporting and safe edits', software_engineer: 'Software Engineer', data_scientist: 'Data Scientist', devops_engineer: 'DevOps Engineer' }
  const tabs = [
    { id: 'input' as const, label: 'Analyze', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'results' as const, label: 'Results', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'graphs' as const, label: 'Graphs', icon: <Network className="w-3.5 h-3.5" /> },
    { id: 'optimize' as const, label: 'Resume', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ]
  return (
    <>
    <article className="print-resume" aria-hidden="true">{optimizedResume}</article>
    <div className="site-workspace min-h-screen bg-white">
      <WorkspaceHeader items={tabs} activeSection={activeTab} onNavigate={navigate} onClear={clearSession} />
      <main id="workspace-main" tabIndex={-1} className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {loading && <RequestProgress label={transfer || 'Analyzing résumé…'} onCancel={() => { cancelPending(); discardFile(); setLoading(false); setNotice('Stopped waiting. Your inputs are available in Analyze. Server processing may still finish.') }} />}
        {proposalLoading && <RequestProgress skeleton={false}
          label={'Checking rewrite suggestions. You can continue editing or export.'}
          onCancel={() => { stopAI(); setNotice('Stopped waiting for AI. Server processing may still finish. Request it again to retry.') }} />}
        {editLoading && <RequestProgress skeleton={false} label={'Applying changes and checking the new revision…'} />}
        {notice && <p role="status" className="mb-4 text-sm text-neutral-600">{notice}</p>}
        {error && <div id="workspace-error" tabIndex={-1} role="alert" className="theme-panel mb-6 p-4 text-sm text-slate-800"><span className="font-semibold">Unable to complete this request. </span>{error}</div>}

        {<div hidden={activeTab !== 'input'}>
          <AuroraBackground className="landing-aurora"><div className="space-y-8">
            {systemStatus?.authentication_required === true && (<details className="text-xs text-neutral-500"><DisclosureSummary className="cursor-pointer">Private deployment access</DisclosureSummary><label className="block mt-2">Access token (only if required)<input type="password" autoComplete="off" value={accessToken} onChange={e => { clearResults(); setAccessToken(e.target.value) }} className="theme-field block border border-neutral-200 rounded-md p-2 mt-1 w-full max-w-md" /></label><p className="mt-2">Kept in memory for this page only. Use HTTPS outside local development.</p></details>)}
            <LandingIntro onStart={() => openWorkspace()} onSample={() => openWorkspace(true)} />
            {systemStatus?.ai_demo && <p className="text-center text-sm"><Link href="/ai-demo" target="_blank" rel="noopener noreferrer" className="underline">Try AI with a fictional sample</Link></p>}
            <div id="resume-workspace" tabIndex={-1} className="workspace-anchor space-y-8">
            <div className="workspace-start">
              <div className="workspace-introduction">
                <h2>Your next role, <span>in focus.</span></h2>
                <p>Start with your experience and the role you have in mind.</p>
              </div>
              <div className="workspace-capabilities">
                {[{ icon: <Brain className="w-3.5 h-3.5" />, label: 'Skill Coverage', on: isOnline }, { icon: <Network className="w-3.5 h-3.5" />, label: 'Entity Graphs', on: isOnline }, { icon: <Shield className="w-3.5 h-3.5" />, label: 'JD Phrase Screening', on: isOnline }].map(({ icon, label, on }, i) => (<div key={i} className={`workspace-capability ${on ? 'text-neutral-800' : 'text-neutral-500'}`}>{icon}{label}</div>))}
              </div>
            </div>

            <DocumentPrivacyNotice hosted={publicDeployment} />
            <div className="document-workspace">
              <div className="document-toolbar">
                <h3><PanelsTopLeft size={15} aria-hidden="true" />Your documents</h3>
                <div className="workspace-samples">
                  <div className="workspace-sample-anchor">
                    <button type="button" aria-expanded={showSampleMenu} aria-controls="workspace-sample-options" onClick={() => setShowSampleMenu(!showSampleMenu)} className="theme-secondary glass-button workspace-sample-trigger disclosure-trigger">
                      <Play className="w-3.5 h-3.5 text-neutral-500" aria-hidden="true" />
                      <span>{selectedSample ? sampleLabels[selectedSample] : 'Try an example'}</span>
                      <ChevronDown className="disclosure-chevron w-3.5 h-3.5 text-neutral-500" aria-hidden="true" />
                    </button>
                    {showSampleMenu && (
                      <div id="workspace-sample-options" className="workspace-sample-options theme-panel">
                        {Object.entries(sampleLabels).map(([key, label]) => (
                          <button key={key} onClick={() => loadSample(key)} className="w-full text-left px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 flex items-center gap-3 border-b border-neutral-50 last:border-0">
                            <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center"><Briefcase className="w-3.5 h-3.5 text-neutral-500" /></div>
                            <div><p className="font-medium">{label}</p><p className="text-xs text-neutral-500">Resume + Job Description</p></div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {guided && <SampleGuide step="input" dismiss={() => setGuideDismissed(true)} />}
              <div className="document-editors">
                <section className="document-editor" aria-labelledby="resume-editor-title">
                  <div className="document-editor-header">
                    <div className="document-editor-title">
                      <span className="document-editor-icon"><FileText size={18} aria-hidden="true" /></span>
                      <div><h3 id="resume-editor-title">Résumé</h3><p>Your experience, in your words.</p></div>
                    </div>
                    <div className="document-input-modes" aria-label="Resume input mode">
                      {(['text', 'pdf'] as const).map(m => (<button type="button" key={m} aria-pressed={uploadMode === m} onClick={() => { if (uploadMode !== m) { cancelPending(); setLoading(false); setError(''); setGuideDismissed(true); setUploadMode(m); discardFile() } }}>{m === 'text' ? 'Paste text' : 'PDF'}</button>))}
                    </div>
                  </div>
                  {uploadMode === 'text' ? (
                    <textarea aria-label="Resume text" maxLength={50000} value={resume} onChange={e => { clearResults(); setSelectedSample(''); setResume(e.target.value) }} placeholder={'Paste your résumé here…\n\nInclude your experience, skills and projects.'} className="document-textarea" />
                  ) : (
                    <div className="document-upload-area">
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="document-upload-button">
                        <Upload size={28} aria-hidden="true" />
                        <span>{selectedFile ? selectedFile.name : 'Choose a PDF resume'}</span>
                        <small>Click to browse · PDFs up to 5 MB</small>
                      </button>
                      <input aria-label="PDF resume" ref={fileInputRef} type="file" accept=".pdf" onChange={e => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        cancelPending()
                        setLoading(false)
                        const problem = pdfProblem(f)
                        setError(problem)
                        if (problem) discardFile()
                        else setSelectedFile(f)
                      }} className="hidden" />
                    </div>
                  )}
                  {uploadMode === 'pdf' && <div className="document-pdf-options space-y-3 text-sm"><p className="text-xs text-neutral-500">Scanned pages are detected and read automatically. Review the extracted text before accepting edits.</p>{!publicDeployment && <input aria-label="PDF password" type="password" autoComplete="off" maxLength={200} value={pdfPassword} onChange={e => setPdfPassword(e.target.value)} className="theme-field border border-neutral-200 rounded-md p-2 w-full" placeholder="PDF password, if needed (not stored)" />}</div>}
                  <div className="document-editor-footer">
                    <span className="document-word-count"><AlignLeft size={13} aria-hidden="true" />{uploadMode === 'text' ? `${countWords(resume)} words` : selectedFile ? `${Math.max(1, Math.ceil(selectedFile.size / 1024))} KB selected` : 'No PDF selected'}</span>
                    <span>Text or PDF · up to 5 MB</span>
                  </div>
                </section>
                <section className="document-editor" aria-labelledby="job-editor-title">
                  <div className="document-editor-header">
                    <div className="document-editor-title">
                      <span className="document-editor-icon"><Target size={18} aria-hidden="true" /></span>
                      <div><h3 id="job-editor-title">Job description</h3><p>The opportunity you’re aiming for.</p></div>
                    </div>
                    <span className="document-role-label">Target role</span>
                  </div>
                  <textarea aria-label="Job description" maxLength={50000} value={jobDescription} onChange={e => { clearResults(); setSelectedSample(''); setJobDescription(e.target.value) }} placeholder={'Paste the job description here…\n\nInclude the responsibilities and requirements.'} className="document-textarea" />
                  <JobBoard feedsEnabled={!publicDeployment || Boolean(systemStatus?.job_feeds)} key={sessionKey} wordCount={countWords(jobDescription)} accessToken={accessToken} onSelect={description => { clearResults(); setJobDescription(description); setSelectedSample('')
                    requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Job description"]')?.focus())
                  }} />
                </section>
              </div>
            </div>

            {!publicDeployment && <details className="workspace-advanced theme-panel">
              <DisclosureSummary><span><SlidersHorizontal size={17} aria-hidden="true" />Advanced analysis</span><span className="workspace-advanced-caption">3 experimental options</span></DisclosureSummary>
              <div className="workspace-advanced-content">
                <label className="workspace-option"><input type="checkbox" disabled={!systemStatus?.capabilities?.semantic_evidence_retrieval} checked={options.useEvidence} onChange={e=>setUseEvidence(e.target.checked)}/><span><span className="workspace-option-title">Find related resume passages<span className="workspace-option-status">{systemStatus?.capabilities?.semantic_evidence_retrieval ? 'Optional' : 'Unavailable'}</span></span><span className="workspace-option-description">Find related resume passages for each job requirement with the semantic encoder. Source quotes need qualification review. {!systemStatus?.capabilities?.semantic_evidence_retrieval && 'Encoder unavailable.'}</span></span></label>
                <label className="workspace-option"><input type="checkbox" disabled={!systemStatus?.capabilities?.job_wording_experiment} checked={options.useResearch} onChange={e => setUseResearch(e.target.checked)} /><span><span className="workspace-option-title">BERT wording analysis<span className="workspace-option-status">{systemStatus?.capabilities?.job_wording_experiment ? 'Experimental' : 'Unavailable'}</span></span><span className="workspace-option-description">Include experimental BERT wording analysis. Trained on AI-reviewed fictional examples. {!systemStatus?.capabilities?.job_wording_experiment && 'Model unavailable.'}</span></span></label>
                <label className="workspace-option"><input type="checkbox" disabled={!systemStatus?.semantic_model?.available} checked={useSemantic} onChange={e => setUseSemantic(e.target.checked)} /><span><span className="workspace-option-title">Semantic matching<span className="workspace-option-status">{systemStatus?.semantic_model?.available ? 'Experimental' : 'Unavailable'}</span></span><span className="workspace-option-description">Include experimental semantic matching. Evaluated on synthetic data only; the baseline score stays separate. {!systemStatus?.semantic_model?.available && 'Model unavailable.'}</span></span></label>
                <button type="button" onClick={() => checkStatus()} className="workspace-refresh">Refresh connection</button>
              </div>
            </details>}
            <div className="flex justify-center pt-4">
              <MetallicButton onClick={runAnalysis} disabled={loading || (uploadMode === 'text' ? !resume.trim() : !selectedFile) || !jobDescription.trim()} className="px-8">
                {loading ? (<><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Analyzing...</span></>) : (<><Brain className="w-5 h-5" /><span>Analyze Resume</span><Zap className="w-4 h-4" /></>)}
              </MetallicButton>
            </div>
            <p className="document-analysis-note">Skill coverage and qualification checks are included in every analysis.</p>
            <p className="workspace-privacy document-privacy"><LockKeyhole size={12} aria-hidden="true" />Your documents are processed on this server. Work is kept in this tab without saved history; clear or reload to start fresh. Download before leaving.</p>
            </div>
          </div></AuroraBackground>
        </div>}

        {visited.has('results') && <div hidden={activeTab !== 'results'}>
          <div className="theme-workspace-content space-y-6">
            {warnings.filter(w => !/^This (?:is|measures) recognized-skill coverage/.test(w)).map((warning, i) => <p key={i} className="mb-3 p-3 rounded-md bg-neutral-50 text-neutral-900 text-sm"><span className="font-medium">Note: </span>{warning}</p>)}
            {!loading && inputReview && (
              <section className="space-y-4 rounded-lg border border-amber-300 bg-amber-50 p-5">
                <h2 className="font-semibold">Check the resume before scoring</h2>
                <p role="status" className="text-sm">{inputReview.message} Correct the text or confirm that it is your resume.</p>
                <textarea aria-label="Resume text to review" value={sourceDraft} maxLength={50000}
                  onChange={e => { cancelPending(); setSourceDraft(e.target.value) }} className="theme-field h-48 w-full rounded-md border border-neutral-300 bg-white p-3 text-sm" />
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => reanalyzeSource()} disabled={!sourceDraft.trim()} className="metallic-button rounded-md bg-black px-4 py-2 text-sm text-white disabled:opacity-40">Analyze corrected text</button>
                  {sourceDraft === inputReview.resume && <button onClick={() => reanalyzeSource(true)} className="theme-secondary rounded-md border border-neutral-400 px-4 py-2 text-sm">Continue with this resume</button>}
                </div>
              </section>
            )}
            {!loading && !analysis && !inputReview && (<div className="flex flex-col items-center justify-center py-32 gap-4 text-center"><div className="w-20 h-20 rounded-lg bg-neutral-100 flex items-center justify-center"><BarChart3 className="w-9 h-9 text-neutral-300" /></div><p className="font-semibold text-neutral-500 text-lg">No results yet</p><p className="text-neutral-500 text-sm">Run an analysis from the Analyze tab</p><button onClick={() => navigate('input')} className="metallic-button mt-2 px-6 py-2.5 bg-neutral-900 text-white text-sm font-medium rounded-md hover:bg-neutral-700 transition-colors">Go to Analyze</button></div>)}
            {!loading && !inputReview && analysis && (<>
              <ResultsOverview key={sessionKey} data={detailedResults ?? {}} score={analysis.atsScore}
                job={analyzedJob} reviewed={optimizedResume} proposals={optimization?.proposals ?? []}
                onEdit={openEditor} preview={() => navigate('optimize', true)}
                editing={editing} showFindings={closeEditor} showEdits={() => showEdits(draftPending ? 'manual' : firstEdit)}
                edits={<>
                  {automatic.progress && <div className="mb-4">{automatic.progress}</div>}
                  {editWorkspace}
                </>}
                guide={guided && <SampleGuide step="results" dismiss={() => setGuideDismissed(true)} />}
                progress={<>
                  {aiReviewStale && <p role="status" className="mb-3 text-sm">The earlier review used a different revision. Analyze again for fresh feedback.</p>}
                </>}
                skills={<>
                  <button className="theme-secondary justify-self-start px-4 py-2 text-sm" onClick={() => navigate('graphs')}>Inspect graphs</button>
                  {(!detailedResults?.evidence_summary || !detailedResults.qualification_summary) && detailedResults?.requirements && (
                <section className="theme-panel space-y-4 rounded-lg border border-neutral-200 p-5">
                  <h3 className="font-medium">Qualification Evidence</h3>
                  <p className="text-sm text-neutral-500">Open a requirement to see the job wording and resume excerpts. The headline score counts recognized skills individually.</p>
                  {detailedResults.requirements.items.map((item, i) => (
                    <details key={i} className="border-t border-neutral-100 pt-3">
                      <DisclosureSummary className="cursor-pointer text-sm">{item.requirement} · {item.priority} · {item.status.replaceAll('_', ' ')}</DisclosureSummary>
                      <p className="mt-2 text-xs text-neutral-600">Job: {item.job_quote}</p>
                      {item.evidence.map((quote, j) => <blockquote key={j} className="theme-evidence mt-2 border-l-2 pl-3 text-sm">{quote}</blockquote>)}
                      <p className="mt-2 text-xs text-neutral-600">{item.note}</p>
                    </details>
                  ))}
                  {!detailedResults.requirements.items.length && <p className="text-sm text-neutral-600">No qualifications recognized by the current rules.</p>}
                  <button onClick={() => navigate('optimize')} className="metallic-button rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white">Preview résumé</button>
                </section>
                  )}
              {(analysis.skillGaps?.length??0)>0 && (<div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5 space-y-3"><div className="flex items-center gap-2 text-sm font-semibold text-neutral-900"><AlertCircle className="w-4 h-4" />Skill Gaps ({analysis.skillGaps.length})</div><div className="flex flex-wrap gap-2">{analysis.skillGaps.map((s,i)=><span key={i} className="theme-chip bg-neutral-50 border border-neutral-200 text-neutral-900 text-xs px-3 py-1.5 rounded-md font-medium">{s}</span>)}</div></div>)}
              {detailedResults?.matching?.skill_overlap.length ? <div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5"><h3 className="font-semibold text-sm mb-3">Resume Evidence for Matched Skills</h3>{detailedResults.matching.skill_overlap.map(skill => <details key={skill} className="py-2 border-b border-neutral-100"><DisclosureSummary className="cursor-pointer text-sm font-medium">{skill}</DisclosureSummary>{detailedResults.skill_evidence?.[skill]?.map((line, i) => <p key={i} className="mt-2 pl-3 border-l-2 text-sm text-neutral-600">{line}</p>)}</details>)}</div> : null}
              {optimization?.sourceResume && <details className="theme-panel border border-neutral-200 rounded-lg p-5"><DisclosureSummary className="font-medium cursor-pointer">Review or Correct Extracted Resume Text</DisclosureSummary><p className="mt-3 text-sm text-neutral-500">Check reading order and OCR before using these results. Corrections start a fresh analysis and discard old proposals.</p><textarea aria-label="Extracted resume text" maxLength={50000} value={sourceDraft} onChange={e => { cancelPending(); setSourceDraft(e.target.value) }} className="theme-field w-full h-64 mt-3 border border-neutral-200 p-3 rounded-md text-sm" /><button onClick={() => reanalyzeSource()} disabled={loading || !sourceDraft.trim()} className="metallic-button mt-3 bg-black text-white rounded-md px-4 py-2 disabled:opacity-40">Analyze corrected text</button></details>}
                </>}
                feedback={<>
              <div className="grid md:grid-cols-3 gap-4">{[{ title: 'ATS & Structure', content: analysis.atsFeedback, icon: <Network className="w-4 h-4" />, c: 'text-neutral-900', bg: 'bg-neutral-50', b: 'border-neutral-200' }, { title: 'Technical Evidence', content: analysis.techFeedback, icon: <Brain className="w-4 h-4" />, c: 'text-neutral-900', bg: 'bg-neutral-50', b: 'border-neutral-200' }, { title: 'Recruiter Review', content: analysis.hrFeedback, icon: <TrendingUp className="w-4 h-4" />, c: 'text-neutral-900', bg: 'bg-neutral-50', b: 'border-neutral-200' }].map(({ title, content, icon, c, bg, b }, i) => (<div key={i} className="theme-panel bg-white border border-neutral-200 rounded-lg p-5 space-y-3"><div className={`flex items-center gap-2 text-sm font-semibold ${c}`}><div className={`w-7 h-7 rounded-lg ${bg} border ${b} flex items-center justify-center`}>{icon}</div>{title}</div><p className="text-neutral-500 text-sm leading-relaxed">{content}</p></div>))}</div>
              {(analysis.recommendations?.length??0)>0 && (<div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5 space-y-3"><div className="flex items-center gap-2 text-sm font-semibold text-neutral-900"><CheckCircle className="w-4 h-4" />Recommendations</div><div className="space-y-2">{analysis.recommendations.map((r,i)=>(<div key={i} className="flex items-start gap-3 text-sm text-neutral-600"><div className="w-5 h-5 rounded-full bg-neutral-50 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold text-neutral-900">{i+1}</div>{r}</div>))}</div></div>)}
              {detailedResults?.reviewers?.map((reviewer, i) => <section key={i} className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-3"><h3 className="font-medium">{reviewer.persona}</h3><p className="text-xs text-neutral-500">{reviewer.method} · {reviewer.rubric}</p>{[...reviewer.strengths, ...reviewer.concerns].map((finding, j) => <div key={j}><p className="text-sm">{finding.statement}</p>{finding.evidence.map((quote, k) => <blockquote key={k} className="theme-evidence mt-2 pl-3 border-l-2 text-sm text-neutral-500">{quote}</blockquote>)}</div>)}{reviewer.recommendations.map((rec, j) => <p key={j} className="text-sm text-neutral-600">{rec}</p>)}</section>)}
              {detailedResults?.local_review && <LocalInsights report={detailedResults.local_review} />}
                </>}
                wording={<>
              {detailedResults?.bias_detection && (<div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5 space-y-3"><h3 className="font-semibold text-neutral-900">Job Wording Review</h3><p className="text-sm text-neutral-500">{detailedResults.bias_detection.note}</p>{detailedResults.bias_detection.flags.length ? detailedResults.bias_detection.flags.map((flag, i) => <p key={i} className="text-sm text-neutral-900">“{flag.phrase}” — {flag.type}</p>) : <p className="text-sm text-neutral-600">No phrases from the screening list were found.</p>}</div>)}
              {detailedResults?.jd_experiment && <ResearchInsights report={detailedResults.jd_experiment} />}
                </>}
                career={<>
              <MarketTools key={`market-${sessionKey}`} resume={optimization?.sourceResume || sourceDraft} jobDescription={analyzedJob} headers={() => ({ ...authHeaders, ...privacy.headers() })} />
              {!publicDeployment && <CareerExplorer key={`career-${sessionKey}`} headers={authHeaders} />}
                </>}
                advancedStatus={<>
                  {optionalBusy && <RequestProgress skeleton={false} label="Baseline ready. Running selected optional analysis…" onCancel={() => { optionalRequests.cancel(); setOptionalBusy(false) }} />}
                  {optionalError && <div role="alert" className="mb-4 text-sm">{optionalError}
                    <button className="theme-secondary ml-2 px-3 py-2" onClick={() => runOptional(optimizedResume, analyzedJob)}>Retry optional analysis</button>
                  </div>}
                </>}
                advanced={<>
                  {!detailedResults?.evidence_matching && !detailedResults?.semantic_matching && !detailedResults?.jd_experiment &&
                    <p className="text-sm text-neutral-600">{optionalBusy ? 'Running selected checks…' : 'No optional results for this revision. Available checks can be selected in Analyze.'}</p>}
                  <button className="theme-secondary justify-self-start px-4 py-2 text-sm" onClick={() => navigate('input')}>Open Analyze</button>
              {detailedResults?.evidence_matching && <EvidenceMatching report={detailedResults.evidence_matching}/>}
              {detailedResults?.semantic_matching && <SemanticInsights report={detailedResults.semantic_matching} />}
                </>}
              />
            </>)}
          </div>
        </div>}

        {visited.has('graphs') && <div hidden={activeTab !== 'graphs'}>
          <div className="theme-workspace-content space-y-6">
            {detailedResults?.score_explanation && <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-3"><h3 className="font-medium">What Changes the Coverage Score</h3><p className="text-sm text-neutral-500">{detailedResults.score_explanation.note}</p>{detailedResults.score_explanation.items.map(item => <p key={item.skill} className="text-sm">Without {item.skill}: {item.score_without_skill}/100 ({item.point_change} points lower)</p>)}</section>}
            {loading ? null : !graphData ? (<div className="flex flex-col items-center justify-center py-32 gap-4 text-center"><div className="w-20 h-20 rounded-lg bg-neutral-100 flex items-center justify-center"><Network className="w-9 h-9 text-neutral-300" /></div><p className="font-semibold text-neutral-500 text-lg">No graph data yet</p><p className="text-neutral-500 text-sm">Run an analysis to generate entity graphs</p><button onClick={() => navigate('input')} className="metallic-button mt-2 px-6 py-2.5 bg-neutral-900 text-white text-sm font-medium rounded-md hover:bg-neutral-700 transition-colors">Go to Analyze</button></div>) : (<>
              <p className="text-sm text-neutral-500">Edges show entities mentioned on the same line. Diagrams display up to 12 nodes and 20 edges; the lists below contain all detected nodes.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[{ label: 'Resume Nodes', value: graphData.resume_graph?.nodes?.length??0, icon: <Database className="w-4 h-4" /> }, { label: 'Resume Edges', value: graphData.resume_graph?.edges?.length??0, icon: <Network className="w-4 h-4" /> }, { label: 'JD Nodes', value: graphData.jd_graph?.nodes?.length??0, icon: <Target className="w-4 h-4" /> }, { label: 'JD Edges', value: graphData.jd_graph?.edges?.length??0, icon: <Activity className="w-4 h-4" /> }].map(({ label, value, icon }, i) => (<div key={i} className="theme-panel bg-white border border-neutral-200 rounded-lg p-5 text-center"><div className="flex justify-center text-neutral-500 mb-2">{icon}</div><div className="text-3xl font-bold text-neutral-900">{value}</div><div className="text-neutral-500 text-xs mt-1">{label}</div></div>))}</div>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="theme-panel min-w-0 bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-sm text-neutral-900 flex items-center gap-2"><div className="w-2.5 h-2.5 shrink-0 rounded-full bg-neutral-900" />Resume Entity Graph</h3><span className="text-xs text-neutral-500">{graphData.resume_graph?.nodes?.length??0} nodes</span></div>
                  <GraphViz nodes={graphData.resume_graph?.nodes??[]} edges={graphData.resume_graph?.edges??[]} color="#171717" />
                </div>
                <div className="theme-panel min-w-0 bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-sm text-neutral-900 flex items-center gap-2"><div className="w-2.5 h-2.5 shrink-0 rounded-full bg-neutral-900" />Job Description Entity Graph</h3><span className="text-xs text-neutral-500">{graphData.jd_graph?.nodes?.length??0} nodes</span></div>
                  <GraphViz nodes={graphData.jd_graph?.nodes??[]} edges={graphData.jd_graph?.edges??[]} color="#171717" />
                </div>
              </div>
              <div key={sessionKey} className="grid items-start gap-6 lg:grid-cols-2">
                {[
                  { title: 'Resume Nodes', nodes: graphData.resume_graph?.nodes ?? [] },
                  { title: 'JD Nodes', nodes: graphData.jd_graph?.nodes ?? [] },
                ].map(({ title, nodes }) => (
                  <details key={title} className="theme-panel min-w-0 rounded-lg border border-neutral-200 bg-white">
                    <DisclosureSummary className="p-5">
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-neutral-900">{title}</span>
                        <span className="theme-chip rounded-md px-2 py-1 text-xs">{nodes.length}</span>
                      </span>
                    </DisclosureSummary>
                    <ul className="mx-5 divide-y divide-neutral-100 border-t border-neutral-100 pb-3">
                      {nodes.map((node, index) => {
                        const Icon = node.type === 'skill' ? Code : node.type === 'role' ? Briefcase : Globe
                        return (
                          <li key={index} className="flex items-center gap-2.5 py-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                              <Icon className="size-3 text-neutral-500" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                              <p className="text-sm font-medium text-neutral-800">{node.id}</p>
                              <p className="text-xs capitalize text-neutral-500">{node.type}</p>
                            </div>
                            <span className="text-sm font-bold text-neutral-900">Detected</span>
                          </li>
                        )
                      })}
                      {!nodes.length && <li className="py-3 text-sm text-neutral-500">No nodes detected.</li>}
                    </ul>
                  </details>
                ))}
              </div>
              {detailedResults?.matching && (<div className="theme-panel bg-white border border-neutral-200 rounded-lg p-5"><h3 className="font-semibold text-sm text-neutral-900 mb-4">Skill Overlap Analysis</h3><div className="grid md:grid-cols-2 gap-5"><div className="space-y-2"><p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Matching Skills</p><div className="flex flex-wrap gap-2">{detailedResults.matching.skill_overlap?.length?detailedResults.matching.skill_overlap.map((s,i)=><span key={i} className="theme-chip bg-neutral-50 border border-neutral-200 text-neutral-900 text-xs px-3 py-1 rounded-md">{s}</span>):<span className="text-neutral-500 text-sm">None found</span>}</div></div><div className="space-y-2"><p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Missing Skills</p><div className="flex flex-wrap gap-2">{detailedResults.matching.missing_skills?.length?detailedResults.matching.missing_skills.map((s,i)=><span key={i} className="theme-chip bg-neutral-50 border border-neutral-200 text-neutral-900 text-xs px-3 py-1 rounded-md">{s}</span>):<span className="text-neutral-500 text-sm">None detected</span>}</div></div></div></div>)}
            </>)}
          </div>
        </div>}

        {visited.has('optimize') && <div hidden={activeTab !== 'optimize'}>
          <div className="theme-workspace-content space-y-6">
            {loading ? null : !optimizedResume ? (<div className="flex flex-col items-center justify-center py-32 gap-4 text-center"><div className="w-20 h-20 rounded-lg bg-neutral-100 flex items-center justify-center"><Sparkles className="w-9 h-9 text-neutral-300" /></div><p className="font-semibold text-neutral-500 text-lg">No clean resume yet</p><p className="text-neutral-500 text-sm">Run an analysis to prepare a clean copy of your resume</p><button onClick={() => navigate('input')} className="metallic-button mt-2 px-6 py-2.5 bg-neutral-900 text-white text-sm font-medium rounded-md hover:bg-neutral-700 transition-colors">Go to Analyze</button></div>) : (<>
              <button className="text-sm" onClick={() => navigate('results')}>← Back to Results</button>
              <h2 className="theme-section-title text-3xl font-semibold">Your résumé</h2>
              {reviewedRevision && <PdfStudio revision={reviewedRevision} endpoint="/api/export-reviewed"
                headers={() => ({ ...authHeaders, ...privacy.headers() })} disabled={editLoading || loading}
                appearance={appearance} onChange={setAppearance} pending={!!pendingRevision || draftPending}
                active={activeTab === 'optimize'} text={optimizedResume}
                onEdit={() => showEdits(draftPending ? 'manual' : 'batch')}
                order={<>                <label className="theme-form-field text-sm flex flex-wrap items-center gap-3">Section order
                  <ThemedSelect aria-label="Section order" disabled={editLoading || loading || draftPending || !!pendingRevision} value={template}
                    onValueChange={value => { void previewEdits(customEdits, acceptedEdits, value) }} className="theme-field border border-neutral-200 p-2 rounded-md">
                    {optimization?.templates?.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </ThemedSelect>
                </label>
</>}>
                <button onClick={() => downloadBlob(new Blob([optimizedResume], { type: 'text/plain;charset=utf-8' }), 'careerlens-resume.txt')} className="theme-secondary border border-neutral-200 text-sm px-4 py-3 rounded-md">Download text</button>
              </PdfStudio>}
            </>)}
          </div>
        </div>}

      </main>
      <footer className="border-t border-neutral-200 mt-20 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-neutral-500 text-sm"><div className="w-5 h-5 rounded-lg bg-neutral-900 flex items-center justify-center"><Brain className="w-3 h-3 text-white" /></div>CareerLens - Resume Analysis</div>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-neutral-500"><span>Entity Graphs</span><span>Skill Coverage</span><span>Job Wording Review</span></div>
          <div className="flex flex-wrap gap-4 text-xs text-neutral-600">
            <Link href="/review" className="underline">Review training examples</Link>
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy and AI</Link>
          </div>
        </div>
      </footer>
    </div>
    {privacy.dialog}
    </>
  )
}
