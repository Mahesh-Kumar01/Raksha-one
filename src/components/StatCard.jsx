export default function StatCard({ label, value, hint, tone = 'neutral', percent }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-top">
        <p className="stat-label">{label}</p>
        <span className="stat-dot" aria-hidden="true" />
      </div>
      <p className="stat-value">{value}</p>
      {hint ? <p className="stat-hint">{hint}</p> : null}
      {typeof percent === 'number' ? (
        <div className="stat-meter" aria-hidden="true">
          <div className="stat-meter-fill" style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
        </div>
      ) : null}
    </article>
  )
}
