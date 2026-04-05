import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const api = axios.create({ baseURL: BASE })

// DUMMY DATA for offline development
export const DUMMY_DATA = {
  kpi: {
    total_features: 10,
    active_users_30d: 456,
    unused_licensed: 3,
    avg_adoption_rate: 67.3
  },
  adoption: [
    { feature_id: 'loan_application', invocation_count: 1240, adoption_rate: 94.5, licensed_but_unused: false, module: 'Lending Core', business_value: 10 },
    { feature_id: 'credit_bureau_check', invocation_count: 1089, adoption_rate: 89.2, licensed_but_unused: false, module: 'Risk Engine', business_value: 9 },
    { feature_id: 'kyc_verification', invocation_count: 876, adoption_rate: 78.3, licensed_but_unused: false, module: 'Compliance', business_value: 8 },
    { feature_id: 'repayment_schedule', invocation_count: 654, adoption_rate: 65.2, licensed_but_unused: false, module: 'Servicing', business_value: 7 },
    { feature_id: 'api_gateway', invocation_count: 543, adoption_rate: 54.8, licensed_but_unused: false, module: 'Infrastructure', business_value: 7 },
    { feature_id: 'reporting_dashboard', invocation_count: 345, adoption_rate: 34.6, licensed_but_unused: false, module: 'Analytics', business_value: 6 },
    { feature_id: 'document_upload', invocation_count: 234, adoption_rate: 23.4, licensed_but_unused: false, module: 'Lending Core', business_value: 6 },
    { feature_id: 'collections_module', invocation_count: 12, adoption_rate: 1.2, licensed_but_unused: true, module: 'Collections', business_value: 5 },
    { feature_id: 'bulk_disbursement', invocation_count: 5, adoption_rate: 0.5, licensed_but_unused: true, module: 'Operations', business_value: 8 },
    { feature_id: 'mobile_checkout', invocation_count: 2, adoption_rate: 0.2, licensed_but_unused: true, module: 'Mobile', business_value: 6 }
  ],
  funnel: [
    { step: 'loan_application', count: 1000, percentage: 100, drop_percentage: 0 },
    { step: 'document_upload', count: 850, percentage: 85, drop_percentage: 15 },
    { step: 'credit_bureau_check', count: 720, percentage: 72, drop_percentage: 13 },
    { step: 'kyc_verification', count: 540, percentage: 54, drop_percentage: 18 },
    { step: 'repayment_schedule', count: 432, percentage: 43.2, drop_percentage: 10.8 }
  ],
  tenants: [
    { id: 't1', name: 'Acme Bank', deployment_mode: 'cloud', consent_enabled: true, pii_masking_level: 'full' },
    { id: 't2', name: 'Rural Cooperative', deployment_mode: 'onprem', consent_enabled: true, pii_masking_level: 'partial' },
    { id: 't3', name: 'FinCorp Global', deployment_mode: 'cloud', consent_enabled: false, pii_masking_level: 'none' }
  ],
  auditLog: [
    { id: 1, action: 'consent_enabled', actor: 'admin@acmebank.com', tenant_id: 't1', timestamp: '2024-04-05T10:30:00', detail: 'Enabled telemetry consent' },
    { id: 2, action: 'pii_level_changed', actor: 'admin@acmebank.com', tenant_id: 't1', timestamp: '2024-04-04T15:22:00', detail: 'Changed PII masking to full' },
    { id: 3, action: 'dashboard_access', actor: 'analyst@acmebank.com', tenant_id: 't1', timestamp: '2024-04-03T09:15:00', detail: 'Accessed feature heatmap' }
  ]
}

// API Functions with fallback to dummy data
export const fetchKPI = async (tenantId) => {
  try {
    const res = await api.get(`/api/analytics/kpi?tenant_id=${tenantId}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.kpi
  }
}

export const fetchAdoption = async (tenantId, days = 30) => {
  try {
    const res = await api.get(`/api/analytics/feature-adoption?tenant_id=${tenantId}&days=${days}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.adoption
  }
}

export const fetchFunnel = async (tenantId, journey = 'loan_application') => {
  try {
    const res = await api.get(`/api/analytics/funnel?tenant_id=${tenantId}&journey=${journey}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.funnel
  }
}

export const fetchTenantComparison = async (featureId) => {
  try {
    const res = await api.get(`/api/analytics/tenant-comparison?feature_id=${featureId}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.adoption.slice(0, 3)
  }
}

export const fetchROI = async (tenantId) => {
  try {
    const res = await api.get(`/api/analytics/roi-scores?tenant_id=${tenantId}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.adoption.map((f, i) => ({
      ...f,
      roi_score: (100 - i * 8).toFixed(1)
    }))
  }
}

export const fetchTenants = async () => {
  try {
    const res = await api.get('/api/tenants')
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.tenants
  }
}

export const fetchAuditLog = async (tenantId) => {
  try {
    const res = await api.get(`/api/compliance/audit-log?tenant_id=${tenantId}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, using dummy data')
    return DUMMY_DATA.auditLog
  }
}

export const askAI = async (question, tenantId) => {
  try {
    const res = await api.post('/api/insights/ask', { question, tenant_id: tenantId })
    return res.data
  } catch (err) {
    console.warn('API unavailable, returning mock AI insight')
    return {
      answer: `Based on your question about "${question}", the data shows strong adoption of core lending features (94.5% for loan_application). However, 3 licensed features (collections_module, bulk_disbursement, mobile_checkout) have near-zero adoption. Recommendation: Audit whether these features are properly configured, or consider feature deprecation to reduce maintenance overhead.`
    }
  }
}

export const fetchAnomaly = async (featureId, tenantId, dropPct = 40) => {
  try {
    const res = await api.get(`/api/insights/anomaly?feature_id=${featureId}&tenant_id=${tenantId}&drop_pct=${dropPct}`)
    return res.data
  } catch (err) {
    console.warn('API unavailable, returning mock anomaly explanation')
    return {
      feature_id: featureId,
      drop_pct: dropPct,
      explanation: `A ${dropPct}% drop in ${featureId} may indicate: 1) UI/UX issues in the feature workflow, 2) Integration failures with downstream systems, or 3) Shifts in customer behavior. Recommended action: Check system logs for errors and conduct a customer segment analysis to identify which tenant accounts are most affected.`
    }
  }
}

export const updateConsent = async (tenantId, enabled) => {
  try {
    const res = await api.put('/api/compliance/consent', { tenant_id: tenantId, enabled, actor: 'admin' })
    return res.data
  } catch (err) {
    console.warn('API call failed, returning mock response')
    return { status: 'updated', consent_enabled: enabled }
  }
}

export const updatePII = async (tenantId, level) => {
  try {
    const res = await api.put('/api/compliance/pii-level', { tenant_id: tenantId, level, actor: 'admin' })
    return res.data
  } catch (err) {
    console.warn('API call failed, returning mock response')
    return { status: 'updated', pii_masking_level: level }
  }
}
