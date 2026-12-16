import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

type AppLayoutProps = {
  currentPath: string
  children: ReactNode
}

export function AppLayout({ currentPath, children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <Sidebar currentPath={currentPath} />
      <div className="min-w-0 flex-1 px-10 pb-10 max-[900px]:px-4 max-[900px]:pb-8">
        <TopBar />
        <main>{children}</main>
      </div>
    </div>
  )
}
