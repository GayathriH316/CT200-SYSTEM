import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const NAV = [
  { to: '/ingest',      icon: '📥', label: 'Ingest Document' },
  { to: '/browse',      icon: '📂', label: 'Browse Nodes' },
  { to: '/selections',  icon: '🗂️',  label: 'Selections' },
  { to: '/generate',    icon: '⚡',  label: 'Generate Tests' },
  { to: '/staleness',   icon: '🔍', label: 'Staleness Check' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">CT</div>
        <div>
          <div className="sidebar-logo-name">CT200</div>
          <div className="sidebar-logo-sub">Document Intelligence</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="sidebar-nav-label">Navigation</div>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
            }
          >
            <span className="sidebar-link-icon">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="status-dot" />
          API Connected
        </div>
        <div className="sidebar-version">v1.0.0</div>
      </div>
    </aside>
  )
}
