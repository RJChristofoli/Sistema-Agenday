import { Sidebar, HeadBar } from '@/components/layout'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:ml-64 min-h-screen transition-all duration-300">
        <HeadBar />
        <main>{children}</main>
      </div>
    </div>
  )
}


