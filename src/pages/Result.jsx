import ResultCard from '../components/ResultCard'

export default function Result({ result, onNavigate }) {
  if (!result) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <span className="empty-icon">◎</span>
          <h1>No analysis yet</h1>
          <p>Submit a situation on Analyze Risk to generate a briefing card.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('analyze')}>
              Create first analysis
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('home')}>
              Back to Home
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
          <p className="eyebrow">Assessment output</p>
          <h1>Risk result</h1>
          <p>Saved locally so the dashboard and alert history stay in sync.</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('analyze')}>
            Analyze Another
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onNavigate('dashboard')}>
            View Dashboard
          </button>
        </div>
      </header>
      <ResultCard result={result} />
    </div>
  )
}
