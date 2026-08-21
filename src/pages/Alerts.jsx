import { useMemo, useState } from 'react'
import RiskBadge from '../components/RiskBadge'
import { CATEGORIES } from '../services/riskEngine'
import { clearHistory, getHistory } from '../services/storage'
import { formatDateTime } from '../utils/format'

const LEVELS = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export default function Alerts({ onNavigate, onRefresh, onLoadDemo }) {
  const history = getHistory()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [level, setLevel] = useState('ALL')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return history.filter((item) => {
      const title = String(item.title || '').toLowerCase()
      const location = String(item.location || '').toLowerCase()
      const warning = String(item.warningMessage || '').toLowerCase()
      const cat = String(item.category || '').toLowerCase()
      const description = String(item.description || '').toLowerCase()
      const matchesQuery =
        !q ||
        title.includes(q) ||
        location.includes(q) ||
        warning.includes(q) ||
        cat.includes(q) ||
        description.includes(q)
      const matchesCategory = category === 'ALL' || item.category === category
      const matchesLevel = level === 'ALL' || item.riskLevel === level
      return matchesQuery && matchesCategory && matchesLevel
    })
  }, [history, query, category, level])

  function handleClear() {
    if (!window.confirm('Clear all stored alerts on this device?')) return
    try {
      clearHistory()
      onRefresh()
    } catch (error) {
      window.alert(error?.message || 'Could not clear history.')
    }
  }

  return (
    <div className="page">
      <header className="page-head split">
        <div>
          <p className="eyebrow">Local register</p>
          <h1>Alert history</h1>
          <p>Search and filter analyses saved in localStorage.</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
            Load Demo Data
          </button>
          <button type="button" className="btn btn-danger" onClick={handleClear} disabled={history.length === 0}>
            Clear history
          </button>
        </div>
      </header>

      {history.length > 0 ? (
      <div className="filters card">
        <label>
          Search alerts
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, location, warning, or category"
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="ALL">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Risk level
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVELS.map((item) => (
              <option key={item} value={item}>
                {item === 'ALL' ? 'All levels' : item}
              </option>
            ))}
          </select>
        </label>
      </div>
      ) : null}

      {history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">◎</span>
          <h2>No alerts stored</h2>
          <p>Create the first analysis, or load demo alerts to populate this register.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('analyze')}>
              Create first analysis
            </button>
            <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
              Try Demo
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h2>No matching alerts</h2>
          <p>Try a different search term or reset the filters.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setQuery('')
              setCategory('ALL')
              setLevel('ALL')
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul className="alert-list">
          {filtered.map((item, index) => (
            <li className={`card alert-item tone-${(item.riskLevel || 'LOW').toLowerCase()}`} key={item.id || `alert-${index}`}>
              <div className="alert-item-head">
                <h3>{item.title}</h3>
                <div className="activity-meta">
                  <span className="score-chip">{item.riskScore}</span>
                  <RiskBadge level={item.riskLevel} />
                </div>
              </div>
              <p className="muted">
                {item.category} · {item.location} · Confidence {item.confidence}%
              </p>
              <p>{item.warningMessage}</p>
              <small>{formatDateTime(item.analyzedAt)}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
