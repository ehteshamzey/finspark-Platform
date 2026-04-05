import { useQuery } from '@tanstack/react-query'
import { useApp } from '../App'
import { fetchKPI, fetchAdoption, askAI } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useEffect, useState } from 'react'
import { Activity, Users, PackageX, TrendingUp, Sparkles } from 'lucide-react'

const KPICard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center gap-4 hover:border-slate-700 transition-all">
    <div className={`p-4 rounded-lg ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-slate-400 text-sm font-medium">{label}</p>
      <p className="text-white text-3xl font-bold mt-1">{value}</p>
    </div>
  </div>
)

export default function Dashboard() {
  const { tenantId, currentTenant } = useApp()
  const { data: kpi, isLoading: kpiLoading } = useQuery({
    queryKey: ['kpi', tenantId],
    queryFn: () => fetchKPI(tenantId)
  })
  const { data: adoption, isLoading: adoptionLoading } = useQuery({
    queryKey: ['adoption', tenantId],
    queryFn: () => fetchAdoption(tenantId)
  })

  const [insight, setInsight] = useState('')
  const [insightLoading, setInsightLoading] = useState(false)

  useEffect(() => {
    setInsightLoading(true)
    askAI('What are the key opportunities to improve feature adoption this quarter?', tenantId).then(res => {
      setInsight(res.answer || '')
      setInsightLoading(false)
    }).catch(() => setInsightLoading(false))
  }, [tenantId])

  const topFeatures = (adoption || []).slice(0, 8)
  const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff', '#f0f9ff', '#f8fafc']

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Feature Intelligence Dashboard</h1>
          <p className="text-slate-400 mt-2">{currentTenant.name} • Last 30 days</p>
        </div>
        <div className="px-4 py-2 bg-slate-800 rounded-lg text-sm">
          <span className="text-slate-400">Deployment: </span>
          <span className={`font-semibold ${currentTenant.deployment_mode === 'cloud' ? 'text-blue-400' : 'text-orange-400'}`}>
            {currentTenant.deployment_mode.toUpperCase()}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          label="Total Features"
          value={kpi?.total_features || 0}
          icon={Activity}
          color="bg-blue-600"
        />
        <KPICard
          label="Active Users (30d)"
          value={kpi?.active_users_30d || 0}
          icon={Users}
          color="bg-green-600"
        />
        <KPICard
          label="Unused Licensed"
          value={kpi?.unused_licensed || 0}
          icon={PackageX}
          color="bg-red-600"
        />
        <KPICard
          label="Avg Adoption Rate"
          value={`${kpi?.avg_adoption_rate || 0}%`}
          icon={TrendingUp}
          color="bg-purple-600"
        />
      </div>

      {/* Feature Adoption Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-6">Feature Usage (Top 8)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topFeatures}>
            <XAxis
              dataKey="feature_id"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis tick={{ fill: '#94a3b8' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
              labelStyle={{ color: '#f1f5f9' }}
              formatter={(value) => [value, 'Invocations']}
            />
            <Bar dataKey="invocation_count" fill="#3b82f6" radius={[8, 8, 0, 0]}>
              {topFeatures.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* AI Insights */}
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800/50 rounded-xl p-6 flex gap-4">
        <Sparkles size={24} className="text-blue-400 flex-shrink-0 mt-1" />
        <div>
          <h3 className="text-white font-bold mb-2 flex items-center gap-2">
            AI Insights
            {insightLoading && <span className="text-xs text-slate-400 animate-pulse">Analyzing...</span>}
          </h3>
          <p className="text-slate-300 leading-relaxed">
            {insightLoading ? 'Generating insights...' : insight}
          </p>
        </div>
      </div>

      {/* Feature Details Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-6">Feature Adoption Details</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Feature</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Module</th>
                <th className="text-right py-3 px-4 text-slate-400 font-medium text-sm">Usage Count</th>
                <th className="text-right py-3 px-4 text-slate-400 font-medium text-sm">Adoption %</th>
                <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Status</th>
              </tr>
            </thead>
            <tbody>
              {(adoption || []).map((f, idx) => (
                <tr key={f.feature_id} className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                  <td className="py-3 px-4">
                    <span className="text-white font-medium">{f.feature_id}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-sm">{f.module}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-blue-400 font-semibold">{f.invocation_count}</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-white font-semibold">{f.adoption_rate.toFixed(1)}%</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {f.licensed_but_unused ? (
                      <span className="inline-block px-3 py-1 bg-red-900 text-red-200 text-xs rounded-full">Unused</span>
                    ) : (
                      <span className="inline-block px-3 py-1 bg-green-900 text-green-200 text-xs rounded-full">Active</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
