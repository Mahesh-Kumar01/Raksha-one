import { normalizeRiskLevel } from '../utils/format'

const STORAGE_KEY = 'raksha_one_history'

export const ALERT_STATUSES = [
  'NEW',
  'ACKNOWLEDGED',
  'IN_PROGRESS',
  'RESOLVED',
]

function asStringList(value) {
  if (!Array.isArray(value)) return []
  return value.map((entry) => String(entry ?? ''))
}

function normalizeStatus(status) {
  const value = String(status || '').toUpperCase()

  return ALERT_STATUSES.includes(value)
    ? value
    : 'NEW'
}

function hydrateItem(item) {
  if (!item || typeof item !== 'object') return null

  return {
    ...item,

    id:
      item.id ||
      `${item.analyzedAt || 'na'}-${String(
        item.title || 'alert'
      ).slice(0, 32)}`,

    title: String(
      item.title || 'Untitled alert'
    ),

    category: String(
      item.category || 'Other'
    ),

    location: String(
      item.location || 'Unknown location'
    ),

    description: String(
      item.description || ''
    ),

    riskLevel: normalizeRiskLevel(
      item.riskLevel
    ),

    riskScore: Number.isFinite(
      Number(item.riskScore)
    )
      ? Number(item.riskScore)
      : 0,

    confidence: Number.isFinite(
      Number(item.confidence)
    )
      ? Number(item.confidence)
      : 0,

    warningMessage: String(
      item.warningMessage || ''
    ),

    recommendedActions: asStringList(
      item.recommendedActions
    ),

    matchedSignals: asStringList(
      item.matchedSignals
    ),

    analyzedAt: item.analyzedAt
      ? String(item.analyzedAt)
      : '',

    alertStatus: normalizeStatus(
      item.alertStatus
    ),

    acknowledgedAt: item.acknowledgedAt
      ? String(item.acknowledgedAt)
      : '',

    inProgressAt: item.inProgressAt
      ? String(item.inProgressAt)
      : '',

    resolvedAt: item.resolvedAt
      ? String(item.resolvedAt)
      : '',
  }
}

function safeParse(raw) {
  try {
    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) return []

    return parsed
      .map(hydrateItem)
      .filter(Boolean)
  } catch {
    return []
  }
}

export function getHistory() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY)

    if (!raw) return []

    return safeParse(raw)
  } catch {
    return []
  }
}

function persist(items) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    )

    return items
  } catch {
    throw new Error(
      'Could not save alerts in this browser. Storage may be full or blocked.'
    )
  }
}

export function saveAnalysis(item) {
  const next = hydrateItem({
    ...item,
    alertStatus: 'NEW',
  })

  if (!next) {
    throw new Error(
      'Could not save this analysis.'
    )
  }

  const history = getHistory()

  history.unshift(next)

  return persist(history)
}

export function setHistory(items) {
  const list = Array.isArray(items)
    ? items
        .map(hydrateItem)
        .filter(Boolean)
    : []

  return persist(list)
}

export function updateAlertStatus(
  alertId,
  status
) {
  const normalizedStatus =
    normalizeStatus(status)

  const history = getHistory()

  const index = history.findIndex(
    (item) => item.id === alertId
  )

  if (index === -1) {
    throw new Error(
      'Alert could not be found.'
    )
  }

  const now = new Date().toISOString()

  const current = history[index]

  const updated = {
    ...current,
    alertStatus: normalizedStatus,
  }

  if (
    normalizedStatus === 'ACKNOWLEDGED' &&
    !current.acknowledgedAt
  ) {
    updated.acknowledgedAt = now
  }

  if (
    normalizedStatus === 'IN_PROGRESS' &&
    !current.inProgressAt
  ) {
    updated.inProgressAt = now

    if (!current.acknowledgedAt) {
      updated.acknowledgedAt = now
    }
  }

  if (
    normalizedStatus === 'RESOLVED' &&
    !current.resolvedAt
  ) {
    updated.resolvedAt = now

    if (!current.acknowledgedAt) {
      updated.acknowledgedAt = now
    }

    if (!current.inProgressAt) {
      updated.inProgressAt = now
    }
  }

  history[index] = hydrateItem(updated)

  return persist(history)
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    throw new Error(
      'Could not clear alerts in this browser.'
    )
  }
}

export function getDashboardStats(
  history = getHistory()
) {
  const list = Array.isArray(history)
    ? history
    : []

  const total = list.length

  const critical = list.filter(
    (i) => i.riskLevel === 'CRITICAL'
  ).length

  const high = list.filter(
    (i) => i.riskLevel === 'HIGH'
  ).length

  const medium = list.filter(
    (i) => i.riskLevel === 'MEDIUM'
  ).length

  const low = list.filter(
    (i) => i.riskLevel === 'LOW'
  ).length

  const newAlerts = list.filter(
    (i) => i.alertStatus === 'NEW'
  ).length

  const acknowledged = list.filter(
    (i) =>
      i.alertStatus === 'ACKNOWLEDGED'
  ).length

  const inProgress = list.filter(
    (i) =>
      i.alertStatus === 'IN_PROGRESS'
  ).length

  const resolved = list.filter(
    (i) =>
      i.alertStatus === 'RESOLVED'
  ).length

  return {
    total,
    highOrCritical: high + critical,
    critical,
    high,
    medium,
    low,

    newAlerts,
    acknowledged,
    inProgress,
    resolved,

    latest: list.slice(0, 5),

    distribution: {
      CRITICAL: critical,
      HIGH: high,
      MEDIUM: medium,
      LOW: low,
    },

    statusDistribution: {
      NEW: newAlerts,
      ACKNOWLEDGED: acknowledged,
      IN_PROGRESS: inProgress,
      RESOLVED: resolved,
    },
  }
}