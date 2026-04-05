import { useQuery } from '@tanstack/react-query'
import { useApp } from '../App'
import { fetchFunnel, fetchAnomaly } from '../api/client'
import { useState } from 'react'
import { Sparkles, TrendingDown } from 'lucide-react'

export default function Funnel() {
  const { tenantId } = useApp()
  const { data: funnel, isLoading } = useQuery({
    queryKey: ['funnel', tenantId],
    queryFn: () => fetchFunnel(tenantId)
  })
  const [anomalyLoading, setAnomalyLoading] = useState(false)
  const [anomalyExplanation, setAnomalyExplanation] = useState('')

  const maxCount = Math.max(...(funnel || []).map(s => s.count), 1)

  const handleAnalyzeStep = async (step) => {
    setAnomalyLoading(true)
    const result = await fetchAnomaly(step, tenantId)
    setAnomalyExplanation(result.explanation)
    setAnomalyLoading(false)
  }

  const worstDropoff = funnel ? funnel.reduce((prev, current) =>
    current.drop_percentage > (prev.drop_percentage || 0) ? current : prev
  ) : null

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">User Journey Funnel</h1>
        <p className="text-slate-400 mt-2">Loan application workflow drop-off analysis</p>
      </div>

      {/* Funnel Visualization */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
        <div className="space-y-6">
          {(funnel || []).map((step, idx) => {
            const barWidth = (step.count / maxCount) * 100
            const isWorstDropoff = worstDropoff && step.step === worstDropoff.step

            return (
              <div key={step.step}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-300 bg-slate-800 px-3 py-1 rounded">
                      Step {idx + 1}
                    </span>
                    <h3 className="font-semibold text-white">{step.step}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{step.count} users</p>
                    <p className="text-slate-400 text-sm">{step.percentage.toFixed(1)}% of start</p>
                  </div>
                </div>

                <div className="relative h-12 bg-slate-800 rounded-lg overflow-hidden">
                  <div
                    className={`h-full rounded-lg flex items-center px-4 transition-all ${
                      isWorstDropoff
                        ? 'bg-red-600'
                        : 'bg-blue-600'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  >
                    <span className="text-white text-sm font-bold">{barWidth.toFixed(0)}%</span>
                  </div>
                </div>

                {step.drop_percentage > 0 && (
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <TrendingDown size={16} className={step.drop_percentage > 15 ? 'text-red-400' : 'text-orange-400'} />
                      <span className={`text-sm font-semibold ${step.drop_percentage > 15 ? 'text-red-400' : 'text-orange-400'}`}>
                        {step.drop_percentage.toFixed(1)}% drop-off
                      </span>
                    </div>
                    <button
                      onClick={() => handleAnalyzeStep(step.step)}
                      className="text-xs px-3 py-1 bg-slate-700 hover:bg-slate-600 text-blue-400 rounded transition"
                    >
                      Analyze
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Anomaly Explanation */}
      {anomalyExplanation && (
        <div className="bg-blue-900/20 border border-blue-800 rounded-xl p-6 flex gap-4">
          <Sparkles size={24} className="text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-white font-bold mb-2">Anomaly Analysis</h3>
            <p className="text-slate-300 leading-relaxed text-sm">
              {anomalyExplanation}
            </p>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold text-white mb-6">Funnel Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total Starters</p>
            <p className="text-white text-2xl font-bold mt-2">{(funnel && funnel[0] ? funnel[0].count : 0)}</p>
          </div>
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total Completions</p>
            <p className="text-white text-2xl font-bold mt-2">{(funnel && funnel[funnel.length - 1] ? funnel[funnel.length - 1].count : 0)}</p>
          </div>
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Completion Rate</p>
            <p className="text-white text-2xl font-bold mt-2">
              {funnel && funnel.length > 0
                ? ((funnel[funnel.length - 1].count / funnel[0].count) * 100).toFixed(1)
                : 0}%
            </p>
          </div>
        </div>
      </div>

      {/* Worst Offender Alert */}
      {worstDropoff && worstDropoff.drop_percentage > 15 && (
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-6">
          <h3 className="text-red-300 font-bold mb-2">🚨 Critical Drop-off Point</h3>
          <p className="text-slate-300 text-sm">
            The "{worstDropoff.step}" step has the highest drop-off at {worstDropoff.drop_percentage.toFixed(1)}%. This is likely a key area for optimization.
          </p>
        </div>
      )}
    </div>
  )
}
