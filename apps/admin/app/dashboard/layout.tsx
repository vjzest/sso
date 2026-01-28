import { SidebarProvider, SidebarTrigger } from "@workspace/ui/components/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { cookies } from "next/headers"

export default async function Layout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const sidebarState = cookieStore.get("sidebar_state")?.value
  const defaultOpen = sidebarState ? sidebarState === "true" : true

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex w-full h-screen">
      <AppSidebar />
      <main className="w-full">
        <SidebarTrigger />
        <div className="p-4">
        {children}
        </div>
      </main>
      </div>
    </SidebarProvider>
  )
}
