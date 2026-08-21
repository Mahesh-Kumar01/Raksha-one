import { useMemo, useState } from 'react'
import RiskBadge from '../components/RiskBadge'
import { CATEGORIES } from '../services/riskEngine'
import { clearHistory, getHistory } from '../services/storage'
import { formatDateTime } from '../utils/format'

const LEVELS = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

function getLevelCount(history, level) {
  return history.filter(
    (item) => item.riskLevel === level
  ).length
}

function getAverageScore(items) {
  if (!items.length) return 0

  return Math.round(
    items.reduce(
      (sum, item) => sum + Number(item.riskScore || 0),
      0
    ) / items.length
  )
}

export default function Alerts({
  onNavigate,
  onRefresh,
  onLoadDemo,
}) {
  const history = getHistory()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [level, setLevel] = useState('ALL')

  const stats = useMemo(() => {
    return {
      total: history.length,
      critical: getLevelCount(history, 'CRITICAL'),
      high: getLevelCount(history, 'HIGH'),
      medium: getLevelCount(history, 'MEDIUM'),
      low: getLevelCount(history, 'LOW'),
    }
  }, [history])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return history.filter((item) => {
      const title = String(
        item.title || ''
      ).toLowerCase()

      const location = String(
        item.location || ''
      ).toLowerCase()

      const warning = String(
        item.warningMessage || ''
      ).toLowerCase()

      const cat = String(
        item.category || ''
      ).toLowerCase()

      const description = String(
        item.description || ''
      ).toLowerCase()

      const signals = Array.isArray(
        item.matchedSignals
      )
        ? item.matchedSignals.join(' ').toLowerCase()
        : ''

      const matchesQuery =
        !q ||
        title.includes(q) ||
        location.includes(q) ||
        warning.includes(q) ||
        cat.includes(q) ||
        description.includes(q) ||
        signals.includes(q)

      const matchesCategory =
        category === 'ALL' ||
        item.category === category

      const matchesLevel =
        level === 'ALL' ||
        item.riskLevel === level

      return (
        matchesQuery &&
        matchesCategory &&
        matchesLevel
      )
    })
  }, [history, query, category, level])

  const averageScore = useMemo(
    () => getAverageScore(filtered),
    [filtered]
  )

  const hasActiveFilters =
    query.trim() ||
    category !== 'ALL' ||
    level !== 'ALL'

  function resetFilters() {
    setQuery('')
    setCategory('ALL')
    setLevel('ALL')
  }

  function handleClear() {
    if (
      !window.confirm(
        'Clear all stored alerts on this device?'
      )
    ) {
      return
    }

    try {
      clearHistory()
      onRefresh()
    } catch (error) {
      window.alert(
        error?.message ||
          'Could not clear history.'
      )
    }
  }

  return (
    <div className="page alerts-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="page-head alerts-header">

        <div>
          <p className="eyebrow">
            Safety operations
          </p>

          <h1>
            Alert Center
          </h1>

          <p>
            Search, filter, and review risk assessments
            captured by Raksha One.
          </p>
        </div>

        <div className="hero-actions">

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

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleClear}
            disabled={history.length === 0}
          >
            Clear History
          </button>

        </div>

      </header>

      {/* =====================================================
          SUMMARY
      ===================================================== */}

      {history.length > 0 ? (
        <section className="alert-summary-grid">

          <article className="alert-summary-card">
            <span>Total alerts</span>
            <strong>{stats.total}</strong>
            <small>
              Stored on this device
            </small>
          </article>

          <article className="alert-summary-card tone-critical">
            <span>Critical</span>
            <strong>{stats.critical}</strong>
            <small>
              Immediate attention
            </small>
          </article>

          <article className="alert-summary-card tone-high">
            <span>High risk</span>
            <strong>{stats.high}</strong>
            <small>
              Elevated response
            </small>
          </article>

          <article className="alert-summary-card">
            <span>Filtered average</span>
            <strong>{averageScore}</strong>
            <small>
              Current result set
            </small>
          </article>

        </section>
      ) : null}

      {/* =====================================================
          FILTERS
      ===================================================== */}

      {history.length > 0 ? (
        <section className="filters alert-filters card">

          <label>
            <span>
              Search alerts
            </span>

            <input
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search title, location, warning, signal..."
            />
          </label>

          <label>
            <span>
              Category
            </span>

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              <option value="ALL">
                All categories
              </option>

              {CATEGORIES.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>
              Risk level
            </span>

            <select
              value={level}
              onChange={(event) =>
                setLevel(event.target.value)
              }
            >
              {LEVELS.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item === 'ALL'
                    ? 'All levels'
                    : item}
                </option>
              ))}
            </select>
          </label>

          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-ghost filter-reset"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          ) : null}

        </section>
      ) : null}

      {/* =====================================================
          EMPTY STATE
      ===================================================== */}

      {history.length === 0 ? (
        <div className="empty-state alert-empty">

          <span className="empty-icon">
            ◎
          </span>

          <p className="eyebrow">
            Alert register
          </p>

          <h2>
            No alerts stored
          </h2>

          <p>
            Create your first analysis or load demo
            alerts to populate the alert center.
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

        </div>
      ) : filtered.length === 0 ? (

        /* ===================================================
           NO RESULTS
           =================================================== */

        <div className="empty-state alert-empty">

          <span className="empty-icon">
            ⌕
          </span>

          <p className="eyebrow">
            Search results
          </p>

          <h2>
            No matching alerts
          </h2>

          <p>
            No stored alert matches the current search
            and filters.
          </p>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

      ) : (

        /* ===================================================
           ALERT LIST
           =================================================== */

        <section className="alerts-results">

          <div className="alerts-results-head">

            <div>
              <p className="eyebrow">
                Alert register
              </p>

              <h2>
                {filtered.length} alert
                {filtered.length === 1
                  ? ''
                  : 's'}
              </h2>
            </div>

            <span className="alert-result-count">
              {history.length} total stored
            </span>

          </div>

          <ul className="alert-list alert-list-enhanced">

            {filtered.map(
              (item, index) => {

                const signals =
                  Array.isArray(
                    item.matchedSignals
                  )
                    ? item.matchedSignals
                    : []

                const actions =
                  Array.isArray(
                    item.recommendedActions
                  )
                    ? item.recommendedActions
                    : []

                return (
                  <li
                    className={`card alert-item alert-item-enhanced tone-${(
                      item.riskLevel ||
                      'LOW'
                    ).toLowerCase()}`}
                    key={
                      item.id ||
                      `alert-${index}`
                    }
                  >

                    {/* Alert Header */}

                    <div className="alert-item-head">

                      <div className="alert-title-area">

                        <div className="alert-title-line">

                          <h3>
                            {item.title}
                          </h3>

                          <RiskBadge
                            level={
                              item.riskLevel
                            }
                          />

                        </div>

                        <p className="muted">
                          {item.category}
                          {' · '}
                          {item.location}
                        </p>

                      </div>

                      <div className="alert-score-area">

                        <span>
                          Risk score
                        </span>

                        <strong>
                          {item.riskScore}
                        </strong>

                      </div>

                    </div>

                    {/* Metadata */}

                    <div className="alert-meta-grid">

                      <div>
                        <span>
                          Confidence
                        </span>

                        <strong>
                          {item.confidence}%
                        </strong>
                      </div>

                      <div>
                        <span>
                          Location
                        </span>

                        <strong>
                          {item.location}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Analyzed
                        </span>

                        <strong>
                          {formatDateTime(
                            item.analyzedAt
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* Warning */}

                    {item.warningMessage ? (
                      <div className="alert-warning">

                        <span
                          className="alert-warning-icon"
                          aria-hidden="true"
                        >
                          !
                        </span>

                        <div>

                          <p className="eyebrow">
                            Warning
                          </p>

                          <p>
                            {item.warningMessage}
                          </p>

                        </div>

                      </div>
                    ) : null}

                    {/* Signals */}

                    {signals.length > 0 ? (
                      <div className="alert-detail-section">

                        <p className="eyebrow">
                          Detected signals
                        </p>

                        <div className="alert-signal-list">

                          {signals.map(
                            (signal, signalIndex) => (
                              <span
                                className="signal-chip"
                                key={`${signalIndex}-${signal}`}
                              >
                                ✓ {signal}
                              </span>
                            )
                          )}

                        </div>

                      </div>
                    ) : null}

                    {/* Actions */}

                    {actions.length > 0 ? (
                      <div className="alert-detail-section">

                        <p className="eyebrow">
                          Recommended actions
                        </p>

                        <ol className="alert-action-list">

                          {actions
                            .slice(0, 3)
                            .map(
                              (
                                action,
                                actionIndex
                              ) => (
                                <li
                                  key={`${actionIndex}-${action}`}
                                >
                                  <span>
                                    {String(
                                      actionIndex + 1
                                    ).padStart(
                                      2,
                                      '0'
                                    )}
                                  </span>

                                  <p>
                                    {action}
                                  </p>
                                </li>
                              )
                            )}

                        </ol>

                      </div>
                    ) : null}

                  </li>
                )
              }
            )}

          </ul>

        </section>
      )}

    </div>
  )
}