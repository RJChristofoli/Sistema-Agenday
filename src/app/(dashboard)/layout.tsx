'use client'

import { Sidebar, HeadBar } from '@/components/layout'
import { SidebarProvider, useSidebarContext } from '@/contexts/SidebarContext'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebarContext()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div
        className={`min-h-screen transition-all duration-300 ease-in-out ${
          collapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <HeadBar />
        <main className="w-full animate-fade-in">{children}</main>
      </div>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute requiredRole="psicologo">
      <SidebarProvider>
        <DashboardContent>{children}</DashboardContent>
      </SidebarProvider>
    </ProtectedRoute>
  )
}


