import { useQuery } from '@tanstack/react-query'
import { useApp } from '../App'
import { fetchAdoption } from '../api/client'
import { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'

const intensityColor = (rate, unused) => {
  if (unused) return 'bg-red-900 border-red-700 hover:bg-red-800'
  if (rate > 70) return 'bg-green-900 border-green-700 hover:bg-green-800'
  if (rate > 40) return 'bg-blue-900 border-blue-700 hover:bg-blue-800'
  if (rate > 15) return 'bg-yellow-900 border-yellow-700 hover:bg-yellow-800'
  return 'bg-red-950 border-red-800 hover:bg-red-900'
}

export default function Heatmap() {
  const { tenantId } = useApp()
  const { data: features, isLoading } = useQuery({
    queryKey: ['adoption', tenantId],
    queryFn: () => fetchAdoption(tenantId)
  })

  const [selectedFeature, setSelectedFeature] = useState(null)

  const unusedCount = (features || []).filter(f => f.licensed_but_unused).length

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Feature Adoption Heatmap</h1>
        <p className="text-slate-400 mt-2">Color intensity indicates adoption health. Red = unused licensed features.</p>
      </div>

      {/* Alert for unused features */}
      {unusedCount > 0 && (
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-red-300">⚠️ {unusedCount} Licensed but Unused Features</h3>
            <p className="text-sm text-red-200 mt-1">Consider evaluating these features for deprecation or re-prioritization.</p>
          </div>
        </div>
      )}

      {/* Heatmap Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {(features || []).map((feature) => (
            <div
              key={feature.feature_id}
              onClick={() => setSelectedFeature(feature)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${intensityColor(feature.adoption_rate, feature.licensed_but_unused)}`}
            >
              <p className="text-white font-semibold text-sm truncate">{feature.feature_id}</p>
              <p className="text-gray-200 text-xs mt-1">{feature.module}</p>
              <p className="text-gray-100 font-bold text-lg mt-3">{feature.adoption_rate.toFixed(1)}%</p>
              <p className="text-gray-300 text-xs mt-1">{feature.invocation_count} calls</p>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Adoption Scale</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-900 rounded"></div>
            <span className="text-sm text-slate-300">&gt;70% (Strong)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-900 rounded"></div>
            <span className="text-sm text-slate-300">40-70% (Good)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-yellow-900 rounded"></div>
            <span className="text-sm text-slate-300">15-40% (Low)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-red-950 rounded"></div>
            <span className="text-sm text-slate-300">&lt;15% (At Risk)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-red-900 rounded"></div>
            <span className="text-sm text-slate-300">Unused License</span>
          </div>
        </div>
      </div>

      {/* Feature Detail Modal */}
      {selectedFeature && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">{selectedFeature.feature_id}</h2>
              <button
                onClick={() => setSelectedFeature(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-slate-400 text-sm">Module</p>
                <p className="text-white font-semibold">{selectedFeature.module}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Adoption Rate</p>
                <p className="text-white font-semibold">{selectedFeature.adoption_rate.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Invocations (30d)</p>
                <p className="text-white font-semibold">{selectedFeature.invocation_count}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Business Value</p>
                <p className="text-white font-semibold">{selectedFeature.business_value}/10</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Status</p>
                <p className={selectedFeature.licensed_but_unused ? 'text-red-400 font-semibold' : 'text-green-400 font-semibold'}>
                  {selectedFeature.licensed_but_unused ? '🔴 Unused' : '🟢 Active'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedFeature(null)}
              className="w-full mt-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
