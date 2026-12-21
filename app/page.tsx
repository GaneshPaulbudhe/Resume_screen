import CareerLens from './local-workspace'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return <CareerLens publicDeployment={process.env.CAREERLENS_PUBLIC === 'true'} />
}
