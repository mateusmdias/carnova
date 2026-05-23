import { createClient } from '../lib/supabase/server'
import SidebarShell from '../components/SidebarShell'

export default async function DashboardLayout({ children }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch shop info for the sidebar
  const { data: shop } = await supabase
    .from('shops')
    .select('name, logo_url')
    .eq('user_id', user?.id)
    .single()

  return (
    <SidebarShell shopName={shop?.name || "My Auto Shop"} userEmail={user?.email}>
      {children}
    </SidebarShell>
  )
}
