const FEATURES = [
  {
    tag: '01',
    title: 'Risk Detection',
    text: 'Score situations from keywords, category, and reported severity using a transparent rule engine.',
  },
  {
    tag: '02',
    title: 'Smart Alerts',
    text: 'Generate clear warning language and keep every assessment in a local alert history.',
  },
  {
    tag: '03',
    title: 'Action Recommendations',
    text: 'Receive practical next steps tailored to disaster, health, cyber, agriculture, and public safety.',
  },
]

const STEPS = [
  { n: '1', title: 'Describe the situation', text: 'Title, location, category, severity, and a short report.' },
  { n: '2', title: 'Get a scored briefing', text: 'Level, score, confidence, warning, and recommended actions.' },
  { n: '3', title: 'Track on the dashboard', text: 'KPIs, risk mix, and recent activity stay in this browser.' },
]

export default function Home({ onNavigate, onLoadDemo }) {
  return (
    <div className="page">
      <section className="hero-grid">
        <div className="hero">
          <p className="eyebrow">Raksha One · Hackathon MVP</p>
          <h1>See the risk before it escalates.</h1>
          <p className="lead">
            Turn a situation report into a scored early-warning briefing in seconds. The engine returns
            a risk level, score, confidence, warning, and recommended actions — fully on localhost, with
            no API keys.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('analyze')}>
              Analyze Risk
            </button>
            <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
              Try Demo
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('dashboard')}>
              View Dashboard
            </button>
          </div>
          <p className="fine-print">
            Prototype only: analysis is deterministic and rule-based. It is not a trained AI model.
          </p>
          <dl className="trust-row">
            <div>
              <dt>Runtime</dt>
              <dd>100% local</dd>
            </div>
            <div>
              <dt>Demo pack</dt>
              <dd>5 sample alerts</dd>
            </div>
            <div>
              <dt>Output</dt>
              <dd>Level · score · actions</dd>
            </div>
          </dl>
        </div>

        <aside className="hero-preview" aria-hidden="true">
          <div className="hero-preview-top">
            <p className="eyebrow">Live briefing preview</p>
            <span className="badge badge-high">HIGH</span>
          </div>
          <div className="hero-level">HIGH</div>
          <p className="hero-title">River flood watch · Assam</p>
          <div className="hero-stats">
            <div>
              <span>Score</span>
              <strong>82</strong>
            </div>
            <div>
              <span>Confidence</span>
              <strong>91%</strong>
            </div>
            <div>
              <span>Category</span>
              <strong>Disaster</strong>
            </div>
          </div>
          <p className="muted">Mobilize response teams and increase monitoring along the river belt.</p>
        </aside>
      </section>

      <section>
        <div className="section-kicker">
          <p className="eyebrow">Capabilities</p>
          <h2>Built for rapid decision support</h2>
          <p>Three capabilities that take a raw report to a shareable briefing.</p>
        </div>
        <div className="grid-3">
          {FEATURES.map((feature) => (
            <article className="card feature-card" key={feature.title}>
              <span className="feature-tag">{feature.tag}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="section-kicker">
          <p className="eyebrow">Workflow</p>
          <h2>From report to action in three steps</h2>
        </div>
        <div className="grid-3">
          {STEPS.map((step) => (
            <article className="card step-card" key={step.n}>
              <span className="step-n">{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card sample-row">
        <div>
          <p className="eyebrow">Demo experience</p>
          <h3>Load five realistic sample alerts</h3>
          <p>Flood, cyber attack, disease outbreak, heavy rainfall, and a minor local incident.</p>
        </div>
        <button type="button" className="btn btn-demo" onClick={onLoadDemo}>
          Load Demo Data
        </button>
      </section>
    </div>
  )
}
