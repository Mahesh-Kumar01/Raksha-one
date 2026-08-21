import { analyzeRisk } from '../services/riskEngine'

const DEMO_CASES = [
  {
    title: 'Flood warning along river belt',
    category: 'Disaster',
    location: 'Guwahati, Assam',
    description:
      'Emergency flood warning after river overflow. Water levels are critical near low-lying settlements and roads may close.',
    severity: 'High',
  },
  {
    title: 'Suspected ransomware cyber attack',
    category: 'Cyber Threat',
    location: 'Mumbai data centre',
    description:
      'Critical cyberattack on internal systems. Ransomware notes appeared after a suspicious login and service outage.',
    severity: 'High',
  },
  {
    title: 'Clustered disease outbreak report',
    category: 'Health',
    location: 'Kozhikode, Kerala',
    description:
      'Health teams report a fever outbreak with rising cases. Hospitals requested pandemic-ready isolation capacity.',
    severity: 'High',
  },
  {
    title: 'Heavy rainfall advisory',
    category: 'Disaster',
    location: 'Chennai, Tamil Nadu',
    description:
      'City bulletin reports heavy rainfall overnight with possible waterlogging on inner roads. Travel delays are likely.',
    severity: 'Medium',
  },
  {
    title: 'Minor local crowd incident',
    category: 'Public Safety',
    location: 'Pune market square',
    description:
      'A small, minor delay after a low-impact stall collapse. Area is safe and conditions look normal.',
    severity: 'Low',
  },
]

export function buildDemoHistory() {
  const base = Date.now()
  return DEMO_CASES.map((input, index) => {
    const result = analyzeRisk(input)
    result.id = `demo-${index + 1}`
    result.analyzedAt = new Date(base - index * 36e5).toISOString()
    return result
  })
}
