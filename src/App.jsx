import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Analyze from './pages/Analyze'
import Result from './pages/Result'
import Dashboard from './pages/Dashboard'
import Alerts from './pages/Alerts'
import AlertDetail from './pages/AlertDetail'
import { getHistory, setHistory } from './services/storage'
import { buildDemoHistory } from './data/demoAlerts'

const PAGE_KEY = 'raksha_one_page'

const PAGES = [
  'home',
  'analyze',
  'result',
  'dashboard',
  'alerts',
  'alert-detail',
]

function readSavedPage() {
  try {
    const saved = sessionStorage.getItem(PAGE_KEY)

    return PAGES.includes(saved)
      ? saved
      : 'home'
  } catch {
    return 'home'
  }
}

export default function App() {
  const [page, setPage] = useState(readSavedPage)

  const [latestResult, setLatestResult] = useState(
    () => getHistory()[0] || null
  )

  const [selectedAlertId, setSelectedAlertId] =
    useState(null)

  const [historyVersion, setHistoryVersion] =
    useState(0)

  useEffect(() => {
    try {
      sessionStorage.setItem(
        PAGE_KEY,
        page
      )
    } catch {
      /* ignore blocked sessionStorage */
    }
  }, [page])

  function refreshHistory() {
    setHistoryVersion(
      (value) => value + 1
    )
  }

  function handleAnalyzed(result) {
    setLatestResult(result)
    refreshHistory()
    setPage('result')
  }

  function loadDemo() {
    try {
      const demo = buildDemoHistory()

      setHistory(demo)

      setLatestResult(
        demo[0] || null
      )

      refreshHistory()
      setPage('dashboard')
    } catch (error) {
      window.alert(
        error?.message ||
          'Could not load demo data.'
      )
    }
  }

  function handleHistoryCleared() {
    setLatestResult(null)
    setSelectedAlertId(null)
    refreshHistory()
  }

  function handleOpenAlert(alertId) {
    setSelectedAlertId(alertId)
    setPage('alert-detail')
  }

  const selectedAlert = selectedAlertId
    ? getHistory().find(
        (item) =>
          item.id === selectedAlertId
      ) || null
    : null

  return (
    <div className="app-shell">

      <Navbar
        page={page}
        onNavigate={setPage}
        onLoadDemo={loadDemo}
        hasResult={Boolean(latestResult)}
      />

      <main>

        {page === 'home' && (
          <Home
            onNavigate={setPage}
            onLoadDemo={loadDemo}
          />
        )}

        {page === 'analyze' && (
          <Analyze
            onComplete={handleAnalyzed}
          />
        )}

        {page === 'result' && (
          <Result
            result={latestResult}
            onNavigate={setPage}
          />
        )}

        {page === 'dashboard' && (
          <Dashboard
            key={historyVersion}
            onNavigate={setPage}
            onLoadDemo={loadDemo}
          />
        )}

        {page === 'alerts' && (
          <Alerts
            key={historyVersion}
            onNavigate={setPage}
            onRefresh={refreshHistory}
            onLoadDemo={loadDemo}
            onOpenAlert={handleOpenAlert}
          />
        )}

        {page === 'alert-detail' && (
          <AlertDetail
            alert={selectedAlert}
            onNavigate={setPage}
            onRefresh={refreshHistory}
          />
        )}

      </main>

      <footer className="footer">

        <p>
          Raksha One prototype · Rule-based
          risk intelligence · Runs fully on localhost
        </p>

        <div className="footer-links">

          <button
            type="button"
            onClick={() => setPage('home')}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => setPage('analyze')}
          >
            Analyze
          </button>

          <button
            type="button"
            onClick={() => setPage('dashboard')}
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => setPage('alerts')}
          >
            Alerts
          </button>

        </div>

      </footer>

    </div>
  )
}