import { useMemo, useState } from 'react'
import RiskBadge from '../components/RiskBadge'
import {
  ALERT_STATUSES,
  updateAlertStatus,
  getHistory,
  clearHistory,
} from '../services/storage'
import { CATEGORIES } from '../services/riskEngine'
import { formatDateTime } from '../utils/format'

const LEVELS = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

const STATUS_LABELS = {
  NEW: 'New',
  ACKNOWLEDGED: 'Acknowledged',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
}

function statusTone(status) {
  return String(status || 'NEW')
    .toLowerCase()
    .replaceAll('_', '-')
}

function getNextAction(status) {
  switch (status) {
    case 'NEW':
      return {
        label: 'Acknowledge',
        next: 'ACKNOWLEDGED',
      }

    case 'ACKNOWLEDGED':
      return {
        label: 'Start Response',
        next: 'IN_PROGRESS',
      }

    case 'IN_PROGRESS':
      return {
        label: 'Resolve',
        next: 'RESOLVED',
      }

    default:
      return null
  }
}

export default function Alerts({
  onNavigate,
  onRefresh,
  onLoadDemo,
}) {
  const [historyVersion, setHistoryVersion] = useState(0)

  const history = useMemo(
    () => getHistory(),
    [historyVersion]
  )

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [level, setLevel] = useState('ALL')
  const [status, setStatus] = useState('ALL')

  const stats = useMemo(() => {
    return {
      total: history.length,

      critical: history.filter(
        (item) => item.riskLevel === 'CRITICAL'
      ).length,

      high: history.filter(
        (item) => item.riskLevel === 'HIGH'
      ).length,

      newAlerts: history.filter(
        (item) =>
          (item.alertStatus || 'NEW') === 'NEW'
      ).length,

      acknowledged: history.filter(
        (item) =>
          item.alertStatus === 'ACKNOWLEDGED'
      ).length,

      inProgress: history.filter(
        (item) =>
          item.alertStatus === 'IN_PROGRESS'
      ).length,

      resolved: history.filter(
        (item) =>
          item.alertStatus === 'RESOLVED'
      ).length,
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
        ? item.matchedSignals
            .join(' ')
            .toLowerCase()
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

      const itemStatus =
        item.alertStatus || 'NEW'

      const matchesStatus =
        status === 'ALL' ||
        itemStatus === status

      return (
        matchesQuery &&
        matchesCategory &&
        matchesLevel &&
        matchesStatus
      )
    })
  }, [
    history,
    query,
    category,
    level,
    status,
  ])

  function resetFilters() {
    setQuery('')
    setCategory('ALL')
    setLevel('ALL')
    setStatus('ALL')
  }

  function refreshAlerts() {
    setHistoryVersion(
      (value) => value + 1
    )

    onRefresh?.()
  }

  function handleStatusChange(
    alertId,
    nextStatus
  ) {
    try {
      updateAlertStatus(
        alertId,
        nextStatus
      )

      refreshAlerts()
    } catch (error) {
      window.alert(
        error?.message ||
          'Could not update alert status.'
      )
    }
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
      refreshAlerts()
    } catch (error) {
      window.alert(
        error?.message ||
          'Could not clear history.'
      )
    }
  }

  const hasActiveFilters =
    Boolean(query.trim()) ||
    category !== 'ALL' ||
    level !== 'ALL' ||
    status !== 'ALL'

  return (
    <div className="page alerts-page">

      {/* HEADER */}

      <header className="page-head alerts-header">
        <div>
          <p className="eyebrow">
            Safety operations
          </p>

          <h1>Alert Center</h1>

          <p>
            Search, prioritize, and manage incident
            response status from one place.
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
            onClick={() =>
              onNavigate('analyze')
            }
          >
            New Analysis
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleClear}
            disabled={!history.length}
          >
            Clear History
          </button>

        </div>
      </header>

      {/* SUMMARY */}

      {history.length > 0 ? (
        <section className="alert-summary-grid">

          <article className="alert-summary-card">
            <span>Total Alerts</span>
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
            <span>High Risk</span>
            <strong>{stats.high}</strong>
            <small>
              Elevated response
            </small>
          </article>

          <article className="alert-summary-card">
            <span>Unresolved</span>
            <strong>
              {stats.total - stats.resolved}
            </strong>
            <small>
              Require response tracking
            </small>
          </article>

        </section>
      ) : null}

      {/* WORKFLOW STATUS */}

      {history.length > 0 ? (
        <section className="alert-workflow-strip">

          <div>
            <span className="workflow-dot new" />
            <strong>{stats.newAlerts}</strong>
            <small>New</small>
          </div>

          <div>
            <span className="workflow-dot acknowledged" />
            <strong>
              {stats.acknowledged}
            </strong>
            <small>Acknowledged</small>
          </div>

          <div>
            <span className="workflow-dot progress" />
            <strong>
              {stats.inProgress}
            </strong>
            <small>In Progress</small>
          </div>

          <div>
            <span className="workflow-dot resolved" />
            <strong>{stats.resolved}</strong>
            <small>Resolved</small>
          </div>

        </section>
      ) : null}

      {/* FILTERS */}

      {history.length > 0 ? (
        <section className="filters alert-filters card">

          <label>
            <span>Search alerts</span>

            <input
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search title, location, warning, signal..."
            />
          </label>

          <label>
            <span>Category</span>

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
            <span>Risk Level</span>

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

          <label>
            <span>Response Status</span>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option value="ALL">
                All statuses
              </option>

              {ALERT_STATUSES.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {STATUS_LABELS[item]}
                  </option>
                )
              )}
            </select>
          </label>

          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-ghost filter-reset"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          ) : null}

        </section>
      ) : null}

      {/* EMPTY STATE */}

      {history.length === 0 ? (
        <div className="empty-state alert-empty">

          <span className="empty-icon">
            ◎
          </span>

          <p className="eyebrow">
            Alert Register
          </p>

          <h2>No alerts stored</h2>

          <p>
            Create your first analysis or load demo
            alerts to populate the alert center.
          </p>

          <div className="hero-actions">

            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onNavigate('analyze')
              }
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

        <div className="empty-state alert-empty">

          <span className="empty-icon">
            ⌕
          </span>

          <p className="eyebrow">
            Search Results
          </p>

          <h2>
            No matching alerts
          </h2>

          <p>
            No stored alert matches the current
            search and filters.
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

        /* ALERT LIST */

        <section className="alerts-results">

          <div className="alerts-results-head">

            <div>
              <p className="eyebrow">
                Alert Register
              </p>

              <h2>
                {filtered.length} Alert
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

                const itemStatus =
                  item.alertStatus || 'NEW'

                const nextAction =
                  getNextAction(
                    itemStatus
                  )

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

                    {/* ALERT HEADER */}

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

                          <span
                            className={`alert-status status-${statusTone(
                              itemStatus
                            )}`}
                          >
                            <span
                              className="alert-status-dot"
                            />

                            {
                              STATUS_LABELS[
                                itemStatus
                              ]
                            }
                          </span>

                        </div>

                        <p className="muted">
                          {item.category}
                          {' · '}
                          {item.location}
                        </p>

                      </div>

                      <div className="alert-score-area">

                        <span>
                          Risk Score
                        </span>

                        <strong>
                          {item.riskScore}
                        </strong>

                      </div>

                    </div>

                    {/* METADATA */}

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

                    {/* WARNING */}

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

                    {/* SIGNALS */}

                    {signals.length > 0 ? (
                      <div className="alert-detail-section">

                        <p className="eyebrow">
                          Detected Signals
                        </p>

                        <div className="alert-signal-list">

                          {signals.map(
                            (
                              signal,
                              signalIndex
                            ) => (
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

                    {/* RECOMMENDED ACTIONS */}

                    {actions.length > 0 ? (
                      <div className="alert-detail-section">

                        <p className="eyebrow">
                          Recommended Actions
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

                    {/* RESPONSE WORKFLOW */}

                    <div className="alert-response">

                      <div className="alert-response-info">

                        <p className="eyebrow">
                          Response Workflow
                        </p>

                        <strong>
                          {
                            STATUS_LABELS[
                              itemStatus
                            ]
                          }
                        </strong>

                        <small>
                          {itemStatus === 'NEW'
                            ? 'Waiting for acknowledgement'
                            : itemStatus ===
                                'ACKNOWLEDGED'
                              ? 'Alert has been reviewed'
                              : itemStatus ===
                                  'IN_PROGRESS'
                                ? 'Response team is working'
                                : 'Incident marked resolved'}
                        </small>

                      </div>

                      <div className="alert-response-actions">

                        {nextAction ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleStatusChange(
                                item.id,
                                nextAction.next
                              )
                            }
                          >
                            {nextAction.label}
                          </button>
                        ) : null}

                        {itemStatus !== 'NEW' ? (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() =>
                              handleStatusChange(
                                item.id,
                                'NEW'
                              )
                            }
                          >
                            Reopen
                          </button>
                        ) : null}

                      </div>

                    </div>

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