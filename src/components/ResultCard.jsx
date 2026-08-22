import RiskBadge from './RiskBadge'
import { formatDateTime, normalizeRiskLevel, riskTone } from '../utils/format'

function clampPercentage(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.min(100, Math.max(0, number))
}

function getRiskDescription(level) {
  switch (level) {
    case 'CRITICAL':
      return 'Immediate attention recommended. Prioritize safety and escalation.'
    case 'HIGH':
      return 'Elevated risk detected. Prompt response and increased monitoring are recommended.'
    case 'MEDIUM':
      return 'Moderate risk detected. Stay alert and continue monitoring the situation.'
    default:
      return 'Lower risk detected. Continue normal monitoring and reassess if conditions change.'
  }
}

export default function ResultCard({ result }) {
  if (!result) return null

  const level = normalizeRiskLevel(result.riskLevel)
  const tone = riskTone(level)

  const score = clampPercentage(result.riskScore)
  const confidence = clampPercentage(result.confidence)

  const actions = Array.isArray(result.recommendedActions)
    ? result.recommendedActions
    : []

  const signals = Array.isArray(result.matchedSignals)
    ? result.matchedSignals
    : []

  return (
    <article className={`result-card result-card-enhanced tone-${tone}`}>
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="result-banner result-banner-enhanced">
        <div className="result-heading">
          <div className="result-heading-top">
            <p className="eyebrow">AI risk assessment</p>
            <RiskBadge level={level} />
          </div>

          <h2>{result.title}</h2>

          <p className="muted result-context">
            <span>{result.category}</span>
            <span aria-hidden="true">·</span>
            <span>{result.location}</span>
          </p>

          <p className="risk-summary">
            {getRiskDescription(level)}
          </p>
        </div>

        <div
          className={`level-hero level-hero-enhanced tone-${tone}`}
          aria-label={`Risk level ${level}`}
        >
          <span>Risk level</span>
          <strong>{level}</strong>
        </div>
      </div>

      {/* =====================================================
          CORE METRICS
      ===================================================== */}

      <div className="result-metrics result-metrics-enhanced">
        <div className="metric-ring-wrap metric-primary">
          <div
            className={`score-ring score-ring-enhanced tone-${tone}`}
            style={{ '--pct': String(score) }}
            role="img"
            aria-label={`Risk score ${score} out of 100`}
          >
            <span>
              <em>{score}</em>
              <small>/100</small>
            </span>
          </div>

          <p>Risk score</p>
        </div>

        <div className="metric-card">
          <div className="metric-card-head">
            <span>Confidence</span>
            <strong>{confidence}%</strong>
          </div>

          <div
            className="meter-track meter-large"
            role="progressbar"
            aria-valuenow={confidence}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label={`Analysis confidence ${confidence}%`}
          >
            <div
              className="meter-fill"
              style={{ width: `${confidence}%` }}
            />
          </div>

          <p className="metric-description">
            Confidence in the current assessment.
          </p>
        </div>

        <div className="metric-card">
          <span>Category</span>
          <strong>{result.category}</strong>
          <p className="metric-description">
            Primary situation classification.
          </p>
        </div>

        <div className="metric-card">
          <span>Location</span>
          <strong>{result.location}</strong>
          <p className="metric-description">
            Reported affected area.
          </p>
        </div>
      </div>

      {/* =====================================================
          WARNING
      ===================================================== */}

      <section className="result-section warning-enhanced">
        <div className="section-icon warning-icon" aria-hidden="true">
          !
        </div>

        <div>
          <p className="eyebrow">Warning</p>

          <p className="warning-message">
            {result.warningMessage ||
              'No specific warning message was returned for this assessment.'}
          </p>
        </div>
      </section>

      {/* =====================================================
          DETECTED SIGNALS
      ===================================================== */}

      {signals.length > 0 ? (
        <section className="result-section signals-section">
          <div className="result-section-heading">
            <div>
              <p className="eyebrow">Detected signals</p>
              <h3>Risk indicators</h3>
            </div>

            <span className="section-count">
              {signals.length} detected
            </span>
          </div>

          <div className="signal-grid">
            {signals.map((signal, index) => (
              <div className="signal-item" key={`${index}-${signal}`}>
                <span className="signal-check" aria-hidden="true">
                  ✓
                </span>

                <span>{signal}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* =====================================================
          RECOMMENDED ACTIONS
      ===================================================== */}

      <section className="result-section actions-section-enhanced">
        <div className="result-section-heading">
          <div>
            <p className="eyebrow">Recommended response</p>
            <h3>Recommended actions</h3>
          </div>

          {actions.length > 0 ? (
            <span className="section-count">
              {actions.length} actions
            </span>
          ) : null}
        </div>

        {actions.length > 0 ? (
          <ol className="actions-list-enhanced">
            {actions.map((action, index) => (
              <li key={`${index}-${action}`}>
                <span className="action-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <div>
                  <strong>Action {index + 1}</strong>
                  <p>{action}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">
            No recommended actions were returned.
          </p>
        )}
      </section>

      {/* =====================================================
          FUTURE AI / ML AREA
      ===================================================== */}

      <section className="future-ai-card">
        <div className="future-ai-icon" aria-hidden="true">
          AI
        </div>

        <div>
         <p className="eyebrow">Intelligence layer</p>

<h3>Hybrid AI Risk Intelligence</h3>

<p>
  Raksha One combines rule-based risk signals with a trained machine
  learning model to produce an explainable safety assessment.
</p>

<div className="intelligence-status">
  {result?.offline ? (
    <>
      <span>● Offline Mode</span>
      <span>● Local Rule Engine</span>
    </>
  ) : (
    <>
      <span>● ML Model Connected</span>
      <span>● Rule Engine Active</span>
    </>
  )}
</div>
<span className="future-badge">
  {result?.offline ? 'OFFLINE ANALYSIS' : 'HYBRID AI'}
</span>

<div className="intelligence-grid">
  <div>
    <strong>Hybrid Analysis</strong>
    <span>Rules + Machine Learning</span>
  </div>

  <div>
    <strong>Explainable Risk</strong>
    <span>Score + confidence + signals</span>
  </div>

  <div>
    <strong>Decision Support</strong>
    <span>Recommended response actions</span>
  </div>
</div>
        </div>

        <span className="future-badge">ML READY</span>
      </section>

      {/* =====================================================
          FOOTER META
      ===================================================== */}

      <div className="result-meta-enhanced">
        <span>
          Analyzed {formatDateTime(result.analyzedAt)}
        </span>

        <span>
          Decision-support output
        </span>
      </div>
    </article>
  )
}