const CATEGORIES = [
  'Disaster',
  'Health',
  'Agriculture',
  'Cyber Threat',
  'Public Safety',
  'Other',
]

const SEVERITIES = ['Low', 'Medium', 'High']

const HIGH_KEYWORDS = [
  'fire',
  'flood',
  'earthquake',
  'outbreak',
  'pandemic',
  'attack',
  'cyberattack',
  'cyber attack',
  'ransomware',
  'fraud',
  'explosion',
  'accident',
  'emergency',
  'critical',
  'tsunami',
  'landslide',
  'cyclone',
  'hurricane',
]

const MEDIUM_KEYWORDS = [
  'warning',
  'suspicious',
  'heavy rain',
  'heavy rainfall',
  'fever',
  'disease',
  'threat',
  'damage',
  'outage',
  'drought',
  'advisory',
]

const LOW_KEYWORDS = ['minor', 'normal', 'small', 'low', 'safe']

const SEVERITY_POINTS = { Low: 18, Medium: 42, High: 68 }

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/-/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function collectHits(haystack) {
  const ranked = [
    ...HIGH_KEYWORDS.map((keyword) => ({ keyword, tier: 'high' })),
    ...MEDIUM_KEYWORDS.map((keyword) => ({ keyword, tier: 'medium' })),
    ...LOW_KEYWORDS.map((keyword) => ({ keyword, tier: 'low' })),
  ].sort((a, b) => b.keyword.length - a.keyword.length)

  let remaining = ` ${haystack} `
  const hits = { high: [], medium: [], low: [] }

  for (const { keyword, tier } of ranked) {
    const needle = ` ${keyword} `
    if (!remaining.includes(needle)) continue
    hits[tier].push(keyword)
    remaining = remaining.split(needle).join(' ')
  }

  return hits
}

function unique(list) {
  return [...new Set(list)]
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function levelFromScore(score) {
  if (score >= 85) return 'CRITICAL'
  if (score >= 65) return 'HIGH'
  if (score >= 40) return 'MEDIUM'
  return 'LOW'
}

function buildWarning(level, input, highHits, mediumHits) {
  const place = input.location || 'the reported area'
  const title = input.title || 'this situation'

  if (level === 'CRITICAL') {
    return `CRITICAL alert for ${place}: "${title}" indicates an immediate, high-impact threat. Rapid response is required.`
  }
  if (level === 'HIGH') {
    const hint = highHits[0] ? ` Signals include "${highHits[0]}".` : ''
    return `High risk detected in ${place}. "${title}" may escalate quickly.${hint} Mobilize response teams and increase monitoring.`
  }
  if (level === 'MEDIUM') {
    const hint = mediumHits[0] ? ` Watch for "${mediumHits[0]}" conditions.` : ''
    return `Elevated risk in ${place} related to "${title}".${hint} Issue an advisory and continue observation.`
  }
  return `Low risk assessment for ${place}. "${title}" currently appears contained. Continue routine monitoring.`
}

function categoryActions(category) {
  switch (category) {
    case 'Disaster':
      return [
        'Coordinate with disaster management and local administration',
        'Check evacuation routes, shelters, and relief supplies',
      ]
    case 'Health':
      return [
        'Notify public health authorities and nearby clinics',
        'Review isolation, screening, and community guidance',
      ]
    case 'Agriculture':
      return [
        'Alert farmer groups and agri-extension officers',
        'Assess crop, livestock, and irrigation exposure',
      ]
    case 'Cyber Threat':
      return [
        'Isolate affected systems and preserve incident logs',
        'Reset credentials and brief the security team',
      ]
    case 'Public Safety':
      return [
        'Inform local law enforcement or civic control rooms',
        'Increase patrols and public communication in the area',
      ]
    default:
      return [
        'Share a situation brief with the on-call coordinator',
        'Reassess if new reports arrive',
      ]
  }
}

function buildActions(level, category) {
  const base = {
    CRITICAL: [
      'Activate emergency protocol immediately',
      'Notify first responders and incident command',
      'Broadcast a public warning for the affected location',
      'Document timeline and keep a live watch',
    ],
    HIGH: [
      'Alert the response team within the next hour',
      'Increase monitoring frequency',
      'Prepare resources and contingency options',
      'Inform key stakeholders',
    ],
    MEDIUM: [
      'Issue a precautionary advisory',
      'Brief local teams and keep a watch brief',
      'Review preparedness checklists',
      'Update status if conditions worsen',
    ],
    LOW: [
      'Log the report in the alert register',
      'Continue routine monitoring',
      'No immediate escalation required',
    ],
  }

  const actions = [...(base[level] || base.LOW), ...categoryActions(category)]
  return unique(actions).slice(0, 6)
}

/**
 * Deterministic, AI-inspired rule engine (not a trained model).
 */
function analyzeRisk(input) {
  const title = String(input.title || '').trim()
  const category = CATEGORIES.includes(input.category) ? input.category : 'Other'
  const location = String(input.location || '').trim()
  const description = String(input.description || '').trim()
  const severity = SEVERITIES.includes(input.severity) ? input.severity : 'Medium'

  const haystack = normalize(`${title} ${description} ${category} ${location}`)
  const { high: highHits, medium: mediumHits, low: lowHits } = collectHits(haystack)

  let score = SEVERITY_POINTS[severity]
  score += highHits.length * 12
  score += mediumHits.length * 7
  score -= Math.min(lowHits.length, 2) * 6

  if (highHits.length >= 2) score += 10
  if (severity === 'High' && highHits.length >= 1) score = Math.max(score, 68)
  if (severity === 'High' && highHits.length >= 2) score = Math.max(score, 88)
  if (severity === 'Low' && highHits.length === 0) {
    score = Math.min(score, 35)
  }

  if (category === 'Cyber Threat' && (highHits.includes('attack') || highHits.includes('cyberattack') || highHits.includes('cyber attack') || highHits.includes('ransomware'))) {
    score += 6
  }
  if (category === 'Disaster' && highHits.some((k) => ['flood', 'fire', 'earthquake', 'cyclone', 'tsunami'].includes(k))) {
    score += 4
  }
  if (category === 'Health' && highHits.some((k) => ['outbreak', 'pandemic'].includes(k))) {
    score += 4
  }

  score = clamp(Math.round(score), 0, 100)
  let riskLevel = levelFromScore(score)

  // Two or more high-impact signals are required for CRITICAL.
  // One high signal (or High severity alone) stays in the HIGH band.
  if (highHits.length >= 2) {
    riskLevel = 'CRITICAL'
    score = Math.max(score, 85)
  } else if (riskLevel === 'CRITICAL') {
    riskLevel = 'HIGH'
    score = 84
  }

  if (riskLevel === 'LOW' && highHits.length >= 1 && severity !== 'Low') {
    riskLevel = 'MEDIUM'
    score = Math.max(score, 42)
  }
  if (severity === 'Low' && highHits.length === 0) {
    riskLevel = 'LOW'
  }

  if (riskLevel === 'LOW') score = clamp(score, 12, 39)
  if (riskLevel === 'MEDIUM') score = clamp(score, 40, 64)
  if (riskLevel === 'HIGH') score = clamp(score, 65, 84)
  if (riskLevel === 'CRITICAL') score = clamp(score, 85, 100)

  const matchCount = highHits.length + mediumHits.length
  let confidence = 62 + Math.min(matchCount * 7, 28)
  if (description.length > 40) confidence += 4
  if (description.length > 120) confidence += 4
  if (title.length > 8) confidence += 2
  if (location.length > 2) confidence += 2
  confidence = clamp(Math.round(confidence), 60, 98)

  const analyzedAt = new Date().toISOString()

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    category,
    location,
    description,
    severity,
    riskLevel,
    riskScore: score,
    confidence,
    warningMessage: buildWarning(riskLevel, { title, location }, highHits, mediumHits),
    recommendedActions: buildActions(riskLevel, category),
    matchedSignals: unique([...highHits, ...mediumHits, ...lowHits]),
    analyzedAt,
  }
}

module.exports = {
  CATEGORIES,
  SEVERITIES,
  analyzeRisk,
}
