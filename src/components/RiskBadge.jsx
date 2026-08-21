import { normalizeRiskLevel, riskTone } from '../utils/format'

export default function RiskBadge({ level }) {
  const safeLevel = normalizeRiskLevel(level)
  return <span className={`badge badge-${riskTone(safeLevel)}`}>{safeLevel}</span>
}
