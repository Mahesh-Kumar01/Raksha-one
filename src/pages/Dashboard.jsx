import StatCard from '../components/StatCard'
import RiskBadge from '../components/RiskBadge'
import { getHistory, getDashboardStats } from '../services/storage'
import { formatDateTime } from '../utils/format'

export default function Dashboard({ onNavigate, onLoadDemo }) {
  const history = getHistory()
  const stats = getDashboardStats(history)
  const maxBar = Math.max(stats.total, 1)
  const pct = (count) => (stats.total ? Math.round((count / stats.total) * 100) : 0)

  if (stats.total === 0) {
    return (
      <div className="page">
        <header className="page-head split">
          <div>
            <p className="eyebrow">Operations view</p>
            <h1>Dashboard</h1>
            <p>KPIs update automatically from alerts stored in this browser.</p>
          </div>
          <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
            Load Demo Data
          </button>
        </header>
        <div className="empty-state">
          <span className="empty-icon">◎</span>
          <h2>No analyses yet</h2>
          <p>Create the first situation report, or load five sample alerts to explore the board.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('analyze')}>
              Create first analysis
            </button>
            <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
              Try Demo
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-head split">
        <div>
          <p className="eyebrow">Operations view</p>
          <h1>Dashboard</h1>
          <p>Live counts from localStorage alert history.</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
            Load Demo Data
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onNavigate('analyze')}>
            New analysis
          </button>
        </div>
      </header>

      <section className="grid-4">
        <StatCard
          label="Total analyses"
          value={stats.total}
          hint="Saved on this device"
          percent={100}
        />
        <StatCard
          label="High / Critical"
          value={stats.highOrCritical}
          hint={`${stats.critical} critical · ${stats.high} high`}
          tone="high"
          percent={pct(stats.highOrCritical)}
        />
        <StatCard
          label="Medium risks"
          value={stats.medium}
          hint="Watch and advise"
          tone="medium"
          percent={pct(stats.medium)}
        />
        <StatCard
          label="Low risks"
          value={stats.low}
          hint="Routine monitoring"
          tone="low"
          percent={pct(stats.low)}
        />
      </section>

      <section className="split-panels">
        <article className="card">
          <h3>Risk distribution</h3>
          <p className="muted">Share of stored alerts by assessed level.</p>
          {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => {
            const count = stats.distribution[level]
            const width = Math.round((count / maxBar) * 100)
            return (
              <div className="bar-row" key={level}>
                <span className={`dist-label ${level.toLowerCase()}`}>{level}</span>
                <div className="bar-track">
                  <div className={`bar-fill ${level.toLowerCase()}`} style={{ width: `${width}%` }} />
                </div>
                <strong>{count}</strong>
              </div>
            )
          })}
        </article>

        <article className="card">
          <h3>Latest alerts</h3>
          <p className="muted">Most recent assessments, newest first.</p>
          <ul className="alert-mini">
            {stats.latest.map((item, index) => (
              <li className={`alert-mini-card tone-${(item.riskLevel || 'LOW').toLowerCase()}`} key={item.id || `latest-${index}`}>
                <div>
                  <p>{item.title}</p>
                  <small>
                    {item.location} · Score {item.riskScore} · {formatDateTime(item.analyzedAt)}
                  </small>
                </div>
                <RiskBadge level={item.riskLevel} />
              </li>
            ))}
          </ul>
        </article>
      </section>

      <article className="card">
        <div className="card-head">
          <div>
            <h3>Recent activity</h3>
            <p className="muted">Newest analyses stored on this device.</p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => onNavigate('alerts')}>
            Open full alerts
          </button>
        </div>
        <ul className="activity-list">
          {history.slice(0, 8).map((item, index) => (
            <li key={item.id || `activity-${index}`}>
              <div>
                <p>{item.title}</p>
                <small>
                  {item.category} · {item.location} · {formatDateTime(item.analyzedAt)}
                </small>
              </div>
              <div className="activity-meta">
                <span className="score-chip">{item.riskScore}</span>
                <RiskBadge level={item.riskLevel} />
              </div>
            </li>
          ))}
        </ul>
      </article>
    </div>
  )
}
