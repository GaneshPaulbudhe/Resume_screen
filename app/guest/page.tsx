import GuestWorkspace from '../guest-workspace'

export const dynamic = 'force-dynamic'

export default function GuestPage() {
  return <GuestWorkspace publicDeployment={process.env.CAREERLENS_PUBLIC === 'true'} />
}
