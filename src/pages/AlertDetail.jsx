import { useMemo, useState } from 'react'

import RiskBadge from '../components/RiskBadge'

import {
  ALERT_STATUSES,
  updateAlertStatus,
  clearHistory,
  getHistory,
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
  onOpenAlert,
}) {
  const history = getHistory()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [level, setLevel] = useState('ALL')
  const [status, setStatus] = useState('ALL')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return history.filter((item) => {
      const title = String(item.title || '').toLowerCase()
      const location = String(item.location || '').toLowerCase()
      const warning = String(
        item.warningMessage || ''
      ).toLowerCase()
      const cat = String(
        item.category || ''
      ).toLowerCase()
      const description = String(
        item.description || ''
      ).toLowerCase()

      const matchesQuery =
        !q ||
        title.includes(q) ||
        location.includes(q) ||
        warning.includes(q) ||
        cat.includes(q) ||
        description.includes(q)

      const matchesCategory =
        category === 'ALL' ||
        item.category === category

      const matchesLevel =
        level === 'ALL' ||
        item.riskLevel === level

      const matchesStatus =
        status === 'ALL' ||
        (item.alertStatus || 'NEW') === status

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

  function handleStatusChange(id, nextStatus) {
    try {
      updateAlertStatus(
        id,
        nextStatus
      )

      onRefresh?.()
    } catch (error) {
      window.alert(
        error?.message ||
          'Could not update alert status.'
      )
    }
  }

  function handleViewDetails(id) {
    if (!id) return

    if (onOpenAlert) {
      onOpenAlert(id)
      return
    }

    onNavigate('alert-detail')
  }

  return (
    <div className="page">

      {/* HEADER */}

      <header className="page-head split">

        <div>
          <p className="eyebrow">
            Local register
          </p>

          <h1>
            Alert history
          </h1>

          <p>
            Search, review, and manage incidents
            stored in the Raksha One alert register.
          </p>
        </div>

        <div className="hero-actions">

          <button
            type="button"
            className="btn btn-demo"
            onClick={onLoadDemo}
          >
            Load Demo Data
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleClear}
            disabled={history.length === 0}
          >
            Clear history
          </button>

        </div>

      </header>

      {/* FILTERS */}

      {history.length > 0 ? (
        <div className="filters card">

          <label>
            Search alerts

            <input
              value={query}
              onChange={(e) =>
                setQuery(e.target.value)
              }
              placeholder="Title, location, warning, or category"
            />
          </label>

          <label>
            Category

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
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
            Risk level

            <select
              value={level}
              onChange={(e) =>
                setLevel(e.target.value)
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
            Response status

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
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
                    {STATUS_LABELS[item] ||
                      item}
                  </option>
                )
              )}
            </select>
          </label>

        </div>
      ) : null}

      {/* EMPTY STATE */}

      {history.length === 0 ? (
        <div className="empty-state">

          <span className="empty-icon">
            ◎
          </span>

          <h2>
            No alerts stored
          </h2>

          <p>
            Create the first analysis, or load
            demo alerts to populate this register.
          </p>

          <div className="hero-actions">

            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onNavigate('analyze')
              }
            >
              Create first analysis
            </button>

            <button
              type="button"
              className="btn btn-demo"
              onClick={onLoadDemo}
            >
              Try Demo
            </button>

          </div>

        </div>

      ) : filtered.length === 0 ? (

        <div className="empty-state">

          <h2>
            No matching alerts
          </h2>

          <p>
            Try a different search term or
            reset the filters.
          </p>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setQuery('')
              setCategory('ALL')
              setLevel('ALL')
              setStatus('ALL')
            }}
          >
            Reset filters
          </button>

        </div>

      ) : (

        /* ALERT LIST */

        <ul className="alert-list">

          {filtered.map((item, index) => {

            const currentStatus =
              item.alertStatus || 'NEW'

            const nextAction =
              getNextAction(
                currentStatus
              )

            return (
              <li
                className={`card alert-item tone-${(
                  item.riskLevel || 'LOW'
                ).toLowerCase()}`}
                key={
                  item.id ||
                  `alert-${index}`
                }
              >

                {/* ALERT HEADER */}

                <div className="alert-item-head">

                  <div>
                    <h3>
                      {item.title}
                    </h3>

                    <p className="muted">
                      {item.category} ·{' '}
                      {item.location} ·
                      Confidence{' '}
                      {item.confidence}%
                    </p>
                  </div>

                  <div className="activity-meta">

                    <span className="score-chip">
                      {item.riskScore}
                    </span>

                    <RiskBadge
                      level={
                        item.riskLevel
                      }
                    />

                  </div>

                </div>

                {/* STATUS */}

                <div className="alert-status-row">

                  <span
                    className={`alert-status status-${statusTone(
                      currentStatus
                    )}`}
                  >
                    <span className="alert-status-dot" />

                    {STATUS_LABELS[
                      currentStatus
                    ] || currentStatus}
                  </span>

                  <small>
                    {formatDateTime(
                      item.analyzedAt
                    )}
                  </small>

                </div>

                {/* WARNING */}

                {item.warningMessage ? (
                  <p>
                    {item.warningMessage}
                  </p>
                ) : null}

                {/* RESPONSE ACTION */}

                <div className="alert-item-actions">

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

                  {currentStatus !==
                  'NEW' ? (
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

                  {/* DETAIL PAGE */}

                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() =>
                      handleViewDetails(
                        item.id
                      )
                    }
                  >
                    View Details →
                  </button>

                </div>

              </li>
            )
          })}

        </ul>
      )}

    </div>
  )
}