import { useQuery } from '@tanstack/react-query'
import { useApp } from '../App'
import { fetchAdoption, fetchTenantComparison } from '../api/client'
import { useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Legend } from 'recharts'

export default function Tenants() {
  const { tenants } = useApp()
  const [selectedFeature, setSelectedFeature] = useState('loan_application')

  // Fetch data for all tenants
  const queries = tenants.map(t => ({
    tenant: t,
    query: useQuery({
      queryKey: ['adoption', t.id],
      queryFn: () => fetchAdoption(t.id)
    })
  }))

  // Prepare radar chart data
  const radarData = tenants.map(tenant => {
    const data = queries.find(q => q.tenant.id === tenant.id)?.query.data || []
    const selected = data.find(f => f.feature_id === selectedFeature)
    return {
      tenant: tenant.name.split(' ')[0],
      adoption: selected ? selected.adoption_rate : 0,
      fill: ['#3b82f6', '#10b981', '#f59e0b'][tenants.indexOf(tenant)]
    }
  })

  // Get all unique features for comparison
  const allFeatures = Array.from(
    new Set(
      queries
        .flatMap(q => (q.query.data || []).map(f => f.feature_id))
    )
  ).sort()

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Multi-Tenant Comparison</h1>
        <p className="text-slate-400 mt-2">Compare feature adoption across customers</p>
      </div>

      {/* Feature Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <label className="block text-sm font-bold text-slate-400 mb-3">Select Feature to Compare:</label>
        <select
          value={selectedFeature}
          onChange={(e) => setSelectedFeature(e.target.value)}
          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
        >
          {allFeatures.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Radar Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold text-white mb-6">{selectedFeature} — Adoption Across Tenants</h2>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#475569" />
            <PolarAngleAxis
              dataKey="tenant"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <Radar
              name={selectedFeature}
              dataKey="adoption"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
            />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Comparison Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold text-white mb-6">Adoption Metrics by Tenant</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Tenant</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Deployment</th>
                <th className="text-right py-3 px-4 text-slate-400 font-medium text-sm">Total Features</th>
                <th className="text-right py-3 px-4 text-slate-400 font-medium text-sm">Avg Adoption</th>
                <th className="text-right py-3 px-4 text-slate-400 font-medium text-sm">Selected Feature</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant, idx) => {
                const tenantData = queries.find(q => q.tenant.id === tenant.id)?.query.data || []
                const selectedFeatureData = tenantData.find(f => f.feature_id === selectedFeature)
                const avgAdoption = tenantData.length > 0
                  ? (tenantData.reduce((sum, f) => sum + f.adoption_rate, 0) / tenantData.length).toFixed(1)
                  : 0

                return (
                  <tr key={tenant.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4">
                      <span className="text-white font-semibold">{tenant.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded ${
                        tenant.deployment_mode === 'cloud'
                          ? 'bg-blue-900 text-blue-200'
                          : 'bg-orange-900 text-orange-200'
                      }`}>
                        {tenant.deployment_mode.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-white font-semibold">{tenantData.length}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-blue-400 font-semibold">{avgAdoption}%</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={`font-semibold ${
                        selectedFeatureData?.adoption_rate > 50
                          ? 'text-green-400'
                          : selectedFeatureData?.adoption_rate > 20
                          ? 'text-yellow-400'
                          : 'text-red-400'
                      }`}>
                        {selectedFeatureData ? `${selectedFeatureData.adoption_rate.toFixed(1)}%` : 'N/A'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tenants.map((tenant, idx) => {
          const tenantData = queries.find(q => q.tenant.id === tenant.id)?.query.data || []
          const avgAdoption = tenantData.length > 0
            ? (tenantData.reduce((sum, f) => sum + f.adoption_rate, 0) / tenantData.length).toFixed(1)
            : 0

          return (
            <div key={tenant.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-white font-bold mb-4">{tenant.name}</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-slate-400 text-sm">Avg Adoption</p>
                  <p className="text-white text-2xl font-bold">{avgAdoption}%</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Deployment</p>
                  <p className={`font-semibold ${tenant.deployment_mode === 'cloud' ? 'text-blue-400' : 'text-orange-400'}`}>
                    {tenant.deployment_mode.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
