import RiskBadge from './RiskBadge'
import { formatDateTime, normalizeRiskLevel, riskTone } from '../utils/format'

export default function ResultCard({ result }) {
  if (!result) return null

  const level = normalizeRiskLevel(result.riskLevel)
  const tone = riskTone(level)

  return (
    <article className={`result-card tone-${tone}`}>
      <div className="result-banner">
        <div>
          <p className="eyebrow">AI-inspired risk assessment</p>
          <h2>{result.title}</h2>
          <p className="muted">
            {result.category} · {result.location}
          </p>
          <div className="result-inline-badge">
            <RiskBadge level={level} />
          </div>
        </div>
        <div className={`level-hero tone-${tone}`}>
          <span>Risk level</span>
          <strong>{level}</strong>
        </div>
      </div>

      <div className="result-metrics">
        <div className="metric-ring-wrap">
          <div
            className={`score-ring tone-${tone}`}
            style={{ '--pct': String(result.riskScore ?? 0) }}
            role="img"
            aria-label={`Risk score ${result.riskScore} out of 100`}
          >
            <span>
              <em>{result.riskScore}</em>
              /100
            </span>
          </div>
          <p>Risk score</p>
        </div>
        <div>
          <span>Confidence</span>
          <strong>{result.confidence}%</strong>
          <div className="meter-track">
            <div className="meter-fill" style={{ width: `${result.confidence}%` }} />
          </div>
        </div>
        <div>
          <span>Category</span>
          <strong>{result.category}</strong>
        </div>
        <div>
          <span>Location</span>
          <strong>{result.location}</strong>
        </div>
      </div>

      <div className="warning">
        <p className="eyebrow">Warning</p>
        <p>{result.warningMessage}</p>
      </div>

      <div className="actions-block">
        <h3>Recommended actions</h3>
        <ol>
          {(result.recommendedActions || []).map((action, index) => (
            <li key={`${index}-${action}`}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {action}
            </li>
          ))}
        </ol>
      </div>

      {Array.isArray(result.matchedSignals) && result.matchedSignals.length ? (
        <div className="signal-row">
          {result.matchedSignals.map((signal, index) => (
            <span className="signal-chip" key={`${index}-${signal}`}>
              {signal}
            </span>
          ))}
        </div>
      ) : null}

      <p className="meta">Analyzed {formatDateTime(result.analyzedAt)}</p>
    </article>
  )
}
