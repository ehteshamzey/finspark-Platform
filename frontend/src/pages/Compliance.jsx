import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useApp } from '../App'
import { fetchAuditLog, fetchTenants, updateConsent, updatePII } from '../api/client'
import { Shield, ToggleLeft, ToggleRight, Clock } from 'lucide-react'
import { useState } from 'react'

export default function Compliance() {
  const { tenantId } = useApp()
  const queryClient = useQueryClient()
  const [selectedTenantForSettings, setSelectedTenantForSettings] = useState(tenantId)

  const { data: auditLog } = useQuery({
    queryKey: ['auditLog', tenantId],
    queryFn: () => fetchAuditLog(tenantId)
  })

  const { data: tenants } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => fetchTenants()
  })

  const currentTenant = tenants?.find(t => t.id === selectedTenantForSettings)

  const consentMutation = useMutation({
    mutationFn: ({ tenantId, enabled }) => updateConsent(tenantId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      queryClient.invalidateQueries({ queryKey: ['auditLog'] })
    }
  })

  const piiMutation = useMutation({
    mutationFn: ({ tenantId, level }) => updatePII(tenantId, level),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      queryClient.invalidateQueries({ queryKey: ['auditLog'] })
    }
  })

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Compliance & Governance</h1>
        <p className="text-slate-400 mt-2">Data privacy policies, consent management, and audit logs</p>
      </div>

      {/* Compliance Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Shield size={24} />
          Telemetry Settings
        </h2>

        <div className="mb-6">
          <label className="block text-sm font-bold text-slate-400 mb-3">Select Tenant:</label>
          <select
            value={selectedTenantForSettings}
            onChange={(e) => setSelectedTenantForSettings(e.target.value)}
            className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
          >
            {tenants?.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {currentTenant && (
          <div className="space-y-6">
            {/* Consent Setting */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-white font-bold">Telemetry Consent</h3>
                  <p className="text-slate-400 text-sm mt-1">Enable feature usage tracking and analytics collection</p>
                </div>
                <button
                  onClick={() => consentMutation.mutate({
                    tenantId: selectedTenantForSettings,
                    enabled: !currentTenant.consent_enabled
                  })}
                  disabled={consentMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded-lg transition"
                >
                  {currentTenant.consent_enabled ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                  {currentTenant.consent_enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
              <div className={`text-xs px-3 py-2 rounded ${currentTenant.consent_enabled ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
                Status: {currentTenant.consent_enabled ? '✅ Active (collecting events)' : '❌ Inactive (no tracking)'}
              </div>
            </div>

            {/* PII Masking Setting */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h3 className="text-white font-bold mb-4">PII Masking Level</h3>
              <p className="text-slate-400 text-sm mb-4">
                Controls how personally identifiable information is protected in stored events
              </p>

              <div className="space-y-3">
                {['none', 'partial', 'full'].map(level => (
                  <label key={level} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="radio"
                      name="pii-level"
                      value={level}
                      checked={currentTenant.pii_masking_level === level}
                      onChange={() => piiMutation.mutate({
                        tenantId: selectedTenantForSettings,
                        level
                      })}
                      disabled={piiMutation.isPending}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <div className="flex-1">
                      <p className="text-white font-semibold capitalize group-hover:text-blue-400 transition">{level}</p>
                      <p className="text-slate-400 text-xs">
                        {level === 'none' && 'No masking — Raw user IDs stored (⚠️ High compliance risk)'}
                        {level === 'partial' && 'Partial masking — Emails/PII hashed, user IDs preserved'}
                        {level === 'full' && 'Full masking — All sensitive data hashed (✅ Recommended for GDPR/SOC2)'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Deployment Info */}
            <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-6">
              <p className="text-slate-400 text-sm">Deployment Mode</p>
              <p className={`text-lg font-bold mt-2 ${
                currentTenant.deployment_mode === 'cloud'
                  ? 'text-blue-400'
                  : 'text-orange-400'
              }`}>
                {currentTenant.deployment_mode.toUpperCase()}
              </p>
              <p className="text-xs text-slate-300 mt-3">
                {currentTenant.deployment_mode === 'cloud'
                  ? '☁️ Cloud deployment: Events sent to central analytics engine'
                  : '🏢 On-Premise deployment: Events stored locally with optional aggregated sync'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Audit Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Clock size={24} />
          Audit Log
        </h2>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {(auditLog || []).map((entry, idx) => (
            <div key={entry.id || idx} className="border border-slate-800 rounded-lg p-4 hover:bg-slate-800/50 transition">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-white font-semibold">{entry.action}</p>
                  <p className="text-slate-400 text-sm">{entry.actor}</p>
                </div>
                <p className="text-xs text-slate-500">{new Date(entry.timestamp).toLocaleDateString()}</p>
              </div>
              {entry.detail && (
                <p className="text-slate-300 text-sm">{entry.detail}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Compliance Standards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-800/50 rounded-xl p-6">
          <h3 className="text-green-300 font-bold mb-3">✅ GDPR Compliance</h3>
          <ul className="text-sm text-slate-300 space-y-2">
            <li>• User ID hashing (SHA-256)</li>
            <li>• Configurable data retention</li>
            <li>• Right to be forgotten support</li>
            <li>• Data processor agreements</li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border border-blue-800/50 rounded-xl p-6">
          <h3 className="text-blue-300 font-bold mb-3">✅ SOC 2 Compliance</h3>
          <ul className="text-sm text-slate-300 space-y-2">
            <li>• End-to-end encryption support</li>
            <li>• Complete audit logging</li>
            <li>• Multi-tenant isolation</li>
            <li>• Role-based access control</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
