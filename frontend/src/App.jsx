import { useState, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  LayoutDashboard,
  Flame,
  TrendingDown,
  Users,
  Shield,
  MessageSquare,
  ChevronRight
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Heatmap from './pages/Heatmap'
import Funnel from './pages/Funnel'
import Tenants from './pages/Tenants'
import Compliance from './pages/Compliance'
import AskAI from './pages/AskAI'

const qc = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30000, retry: 1 }
  }
})

export const AppCtx = createContext({})
export const useApp = () => useContext(AppCtx)

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/heatmap', icon: Flame, label: 'Heatmap' },
  { to: '/funnel', icon: TrendingDown, label: 'Funnel' },
  { to: '/tenants', icon: Users, label: 'Tenants' },
  { to: '/compliance', icon: Shield, label: 'Compliance' },
  { to: '/ask', icon: MessageSquare, label: 'Ask AI' }
]

function Sidebar({ tenantId, setTenantId, tenants }) {
  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Flame size={18} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">FinSpark</h1>
        </div>
        <p className="text-xs text-slate-400">Enterprise Feature Intelligence</p>
      </div>

      <div className="flex-1 p-4">
        <nav className="space-y-1">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <item.icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <label className="text-xs text-slate-400 block mb-2">SELECT TENANT</label>
        <select
          value={tenantId}
          onChange={(e) => setTenantId(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-sm text-white focus:outline-none focus:border-blue-500"
        >
          {tenants.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default function App() {
  const [tenantId, setTenantId] = useState('t1')
  const [tenants] = useState([
    { id: 't1', name: 'Acme Bank', deployment_mode: 'cloud' },
    { id: 't2', name: 'Rural Cooperative', deployment_mode: 'onprem' },
    { id: 't3', name: 'FinCorp Global', deployment_mode: 'cloud' }
  ])

  const currentTenant = tenants.find(t => t.id === tenantId) || tenants[0]

  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AppCtx.Provider value={{ tenantId, setTenantId, tenants, currentTenant }}>
          <div className="flex h-screen bg-dark">
            <Sidebar tenantId={tenantId} setTenantId={setTenantId} tenants={tenants} />
            <div className="flex-1 overflow-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/heatmap" element={<Heatmap />} />
                <Route path="/funnel" element={<Funnel />} />
                <Route path="/tenants" element={<Tenants />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/ask" element={<AskAI />} />
              </Routes>
            </div>
          </div>
        </AppCtx.Provider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
