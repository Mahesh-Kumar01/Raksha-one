import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
)

const LEVELS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

function normalizeLevel(level) {
  const value = String(level || '').toUpperCase()
  return LEVELS.includes(value) ? value : 'LOW'
}

function formatLabel(date) {
  if (!date) return 'Unknown'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Unknown'

  return parsed.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  })
}

function buildDistribution(history) {
  const counts = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  }

  history.forEach((item) => {
    counts[normalizeLevel(item.riskLevel)] += 1
  })

  return counts
}

function buildCategories(history) {
  const counts = {}

  history.forEach((item) => {
    const category = String(item.category || 'Other')
    counts[category] = (counts[category] || 0) + 1
  })

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
}

export default function RiskAnalytics({ history = [] }) {
  if (!history.length) {
    return (
      <section className="card analytics-empty">
        <div className="analytics-empty-icon">⌁</div>
        <p className="eyebrow">Risk intelligence</p>
        <h2>Analytics will appear here</h2>
        <p>
          Create risk assessments to generate score, confidence, category,
          and risk-level trends.
        </p>
      </section>
    )
  }

  const chronological = [...history]
    .filter((item) => item.analyzedAt)
    .sort(
      (a, b) =>
        new Date(a.analyzedAt).getTime() -
        new Date(b.analyzedAt).getTime()
    )

  const recent = chronological.slice(-12)

  const distribution = buildDistribution(history)
  const categories = buildCategories(history)

  const scoreData = {
    labels: recent.map((item) => formatLabel(item.analyzedAt)),
    datasets: [
      {
        label: 'Risk score',
        data: recent.map((item) => Number(item.riskScore || 0)),
        tension: 0.35,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const confidenceData = {
    labels: recent.map((item) => formatLabel(item.analyzedAt)),
    datasets: [
      {
        label: 'Confidence',
        data: recent.map((item) => Number(item.confidence || 0)),
        tension: 0.35,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const distributionData = {
    labels: LEVELS,
    datasets: [
      {
        label: 'Assessments',
        data: LEVELS.map((level) => distribution[level]),
        borderWidth: 0,
      },
    ],
  }

  const categoryData = {
    labels: categories.map(([category]) => category),
    datasets: [
      {
        label: 'Assessments',
        data: categories.map(([, count]) => count),
        borderRadius: 8,
      },
    ],
  }

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: {
          precision: 0,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  const distributionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  }

  const categoryOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  return (
    <section className="analytics-section">
      <div className="analytics-heading">
        <div>
          <p className="eyebrow">Risk intelligence</p>
          <h2>Analytics & trends</h2>
          <p className="muted">
            Visual analysis of assessments stored in Raksha One.
          </p>
        </div>

        <span className="analytics-count">
          {history.length} assessments
        </span>
      </div>

      <div className="analytics-grid">
        <article className="card analytics-card analytics-wide">
          <div className="analytics-card-head">
            <div>
              <h3>Risk score trend</h3>
              <p className="muted">
                Latest {recent.length} assessments
              </p>
            </div>
          </div>

          <div className="chart-container">
            <Line data={scoreData} options={lineOptions} />
          </div>
        </article>

        <article className="card analytics-card">
          <div className="analytics-card-head">
            <div>
              <h3>Risk distribution</h3>
              <p className="muted">
                Assessments by risk level
              </p>
            </div>
          </div>

          <div className="chart-container chart-doughnut">
            <Doughnut
              data={distributionData}
              options={distributionOptions}
            />
          </div>
        </article>

        <article className="card analytics-card">
          <div className="analytics-card-head">
            <div>
              <h3>Category breakdown</h3>
              <p className="muted">
                Most frequent situation types
              </p>
            </div>
          </div>

          <div className="chart-container">
            <Bar data={categoryData} options={categoryOptions} />
          </div>
        </article>

        <article className="card analytics-card analytics-wide">
          <div className="analytics-card-head">
            <div>
              <h3>Confidence trend</h3>
              <p className="muted">
                Assessment confidence over recent activity
              </p>
            </div>
          </div>

          <div className="chart-container">
            <Line data={confidenceData} options={lineOptions} />
          </div>
        </article>
      </div>
    </section>
  )
}