import LocalWorkspace from '../local-workspace'

export const dynamic = 'force-dynamic'
export default function LocalPage() {
  return <LocalWorkspace publicDeployment={process.env.CAREERLENS_PUBLIC === 'true'} />
}
