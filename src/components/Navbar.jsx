import { useState } from 'react'

export default function Navbar({ page, onNavigate, onLoadDemo, hasResult }) {
  const [open, setOpen] = useState(false)

  const links = [
    { id: 'home', label: 'Home' },
    { id: 'analyze', label: 'Analyze' },
    { id: 'result', label: 'Result' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'alerts', label: 'Alerts' },
  ]

  function go(id) {
    onNavigate(id)
    setOpen(false)
  }

  function handleDemo() {
    onLoadDemo()
    setOpen(false)
  }

  return (
    <header className="nav">
      <div className="nav-inner">
        <button className="brand" type="button" onClick={() => go('home')}>
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <span>
            Raksha One
            <small>Early warning intelligence</small>
          </span>
        </button>

        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <div className={`nav-cluster ${open ? 'open' : ''}`}>
          <nav className="nav-links" aria-label="Primary">
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                className={page === link.id ? 'active' : ''}
                onClick={() => go(link.id)}
              >
                {link.label}
                {link.id === 'result' && hasResult ? <span className="nav-dot" /> : null}
              </button>
            ))}
          </nav>
          <button type="button" className="btn btn-demo" onClick={handleDemo}>
            Try Demo
          </button>
        </div>
      </div>
    </header>
  )
}
