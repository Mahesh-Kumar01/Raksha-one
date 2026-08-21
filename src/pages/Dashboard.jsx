import { useMemo, useState } from 'react'
import StatCard from '../components/StatCard'
import RiskBadge from '../components/RiskBadge'
import RiskAnalytics from '../components/RiskAnalytics'
import { getHistory, getDashboardStats } from '../services/storage'
import { formatDateTime } from '../utils/format'

const RISK_LEVELS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

function getAverageScore(history) {
  if (!history.length) return 0

  const total = history.reduce(
    (sum, item) => sum + Number(item.riskScore || 0),
    0
  )

  return Math.round(total / history.length)
}

function getAverageConfidence(history) {
  if (!history.length) return 0

  const total = history.reduce(
    (sum, item) => sum + Number(item.confidence || 0),
    0
  )

  return Math.round(total / history.length)
}

function getOverallStatus(stats) {
  if (stats.critical > 0) return 'CRITICAL ATTENTION'
  if (stats.high > 0) return 'ELEVATED RISK'
  if (stats.medium > 0) return 'MONITORING'
  return 'STABLE'
}

export default function Dashboard({ onNavigate, onLoadDemo }) {
  const [refreshKey, setRefreshKey] = useState(0)

  const data = useMemo(() => {
    const history = getHistory()
    const stats = getDashboardStats(history)

    return {
      history,
      stats,
      averageScore: getAverageScore(history),
      averageConfidence: getAverageConfidence(history),
      status: getOverallStatus(stats),
    }
  }, [refreshKey])

  const {
    history,
    stats,
    averageScore,
    averageConfidence,
    status,
  } = data

  const maxBar = Math.max(
    ...RISK_LEVELS.map(
      (level) => stats.distribution[level] || 0
    ),
    1
  )

  const percentage = (count) =>
    stats.total
      ? Math.round((count / stats.total) * 100)
      : 0

  function refreshDashboard() {
    setRefreshKey((value) => value + 1)
  }

  /* =========================================================
     EMPTY DASHBOARD
     ========================================================= */

  if (stats.total === 0) {
    return (
      <div className="page dashboard-page">
        <header className="page-head dashboard-header">
          <div>
            <p className="eyebrow">Safety command center</p>

            <h1>Dashboard</h1>

            <p>
              Monitor risk assessments, identify emerging
              patterns, and review recent safety activity.
            </p>
          </div>

          <div className="dashboard-actions">
            <button
              type="button"
              className="btn btn-demo"
              onClick={onLoadDemo}
            >
              Load Demo Data
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('analyze')}
            >
              New Analysis
            </button>
          </div>
        </header>

        <section className="dashboard-empty card">
          <div
            className="dashboard-empty-icon"
            aria-hidden="true"
          >
            ◎
          </div>

          <p className="eyebrow">
            No activity yet
          </p>

          <h2>
            Your safety dashboard is ready.
          </h2>

          <p>
            Create your first risk assessment to start
            building your safety history and analytics.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('analyze')}
            >
              Create First Analysis
            </button>

            <button
              type="button"
              className="btn btn-demo"
              onClick={onLoadDemo}
            >
              Explore Demo
            </button>
          </div>
        </section>
      </div>
    )
  }

  /* =========================================================
     MAIN DASHBOARD
     ========================================================= */

  return (
    <div className="page dashboard-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="page-head dashboard-header">
        <div>
          <div className="dashboard-title-row">
            <p className="eyebrow">
              Safety command center
            </p>

            <span
              className={`system-status status-${status
                .toLowerCase()
                .replaceAll(' ', '-')}`}
            >
              <span
                className="status-dot"
                aria-hidden="true"
              />

              {status}
            </span>
          </div>

          <h1>Dashboard</h1>

          <p>
            A live view of your stored risk assessments
            and recent safety activity.
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={refreshDashboard}
          >
            Refresh
          </button>

          <button
            type="button"
            className="btn btn-demo"
            onClick={onLoadDemo}
          >
            Load Demo
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('analyze')}
          >
            New Analysis
          </button>
        </div>
      </header>

      {/* =====================================================
          KPI CARDS
      ===================================================== */}

      <section className="dashboard-kpis">

        <StatCard
          label="Total assessments"
          value={stats.total}
          hint="Stored on this device"
          percent={100}
        />

        <StatCard
          label="High / Critical"
          value={stats.highOrCritical}
          hint={`${stats.critical} critical · ${stats.high} high`}
          tone="high"
          percent={percentage(stats.highOrCritical)}
        />

        <StatCard
          label="Average risk"
          value={averageScore}
          hint="Across all assessments"
          tone={
            averageScore >= 60
              ? 'high'
              : averageScore >= 30
                ? 'medium'
                : 'low'
          }
          percent={averageScore}
        />

        <StatCard
          label="AI confidence"
          value={`${averageConfidence}%`}
          hint="Average assessment confidence"
          tone="neutral"
          percent={averageConfidence}
        />

      </section>

      {/* =====================================================
          RISK DISTRIBUTION + RECENT ALERTS
      ===================================================== */}

      <section className="dashboard-grid">

        {/* Risk Distribution */}

        <article className="card dashboard-panel">

          <div className="dashboard-panel-head">

            <div>
              <p className="eyebrow">
                Risk intelligence
              </p>

              <h2>
                Risk distribution
              </h2>

              <p className="muted">
                Distribution of assessments by current
                risk level.
              </p>
            </div>

            <span className="panel-total">
              {stats.total} total
            </span>

          </div>

          <div className="distribution-list">

            {RISK_LEVELS.map((level) => {

              const count =
                stats.distribution[level] || 0

              const width =
                Math.round(
                  (count / maxBar) * 100
                )

              const share =
                percentage(count)

              return (
                <div
                  className="distribution-item"
                  key={level}
                >

                  <div className="distribution-meta">

                    <span
                      className={`dist-label ${level.toLowerCase()}`}
                    >
                      {level}
                    </span>

                    <span>
                      {count} · {share}%
                    </span>

                  </div>

                  <div className="bar-track dashboard-bar">

                    <div
                      className={`bar-fill ${level.toLowerCase()}`}
                      style={{
                        width: `${width}%`,
                      }}
                    />

                  </div>

                </div>
              )
            })}

          </div>

        </article>

        {/* Recent Alerts */}

        <article className="card dashboard-panel">

          <div className="dashboard-panel-head">

            <div>
              <p className="eyebrow">
                Latest intelligence
              </p>

              <h2>
                Recent alerts
              </h2>

              <p className="muted">
                Your five most recent assessments.
              </p>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('alerts')}
            >
              View all
            </button>

          </div>

          <ul className="alert-mini dashboard-alerts">

            {stats.latest.map(
              (item, index) => (

                <li
                  className={`alert-mini-card tone-${(
                    item.riskLevel || 'LOW'
                  ).toLowerCase()}`}
                  key={
                    item.id ||
                    `latest-${index}`
                  }
                >

                  <div className="alert-mini-content">

                    <p>
                      {item.title}
                    </p>

                    <small>
                      {item.location} · Score{' '}
                      {item.riskScore}
                    </small>

                  </div>

                  <RiskBadge
                    level={item.riskLevel}
                  />

                </li>

              )
            )}

          </ul>

        </article>

      </section>

      {/* =====================================================
          RECENT ACTIVITY
      ===================================================== */}

      <article className="card dashboard-panel activity-panel">

        <div className="dashboard-panel-head">

          <div>
            <p className="eyebrow">
              Activity stream
            </p>

            <h2>
              Recent assessments
            </h2>

            <p className="muted">
              Latest risk events stored by Raksha One.
            </p>
          </div>

          <button
            type="button"
            className="text-button"
            onClick={() => onNavigate('alerts')}
          >
            Open alerts
          </button>

        </div>

        <div className="activity-table">

          <div className="activity-table-head">

            <span>
              Situation
            </span>

            <span>
              Category / Location
            </span>

            <span>
              Score
            </span>

            <span>
              Risk
            </span>

          </div>

          {history.slice(0, 8).map(
            (item, index) => (

              <div
                className="activity-table-row"
                key={
                  item.id ||
                  `activity-${index}`
                }
              >

                <div>

                  <strong>
                    {item.title}
                  </strong>

                  <small>
                    {formatDateTime(
                      item.analyzedAt
                    )}
                  </small>

                </div>

                <div>

                  <span>
                    {item.category}
                  </span>

                  <small>
                    {item.location}
                  </small>

                </div>

                <div>

                  <span className="score-chip">
                    {item.riskScore}
                  </span>

                </div>

                <div>

                  <RiskBadge
                    level={item.riskLevel}
                  />

                </div>

              </div>

            )
          )}

        </div>

      </article>

      {/* =====================================================
          PHASE 3B — RISK ANALYTICS
      ===================================================== */}

      <RiskAnalytics history={history} />

    </div>
  )
}