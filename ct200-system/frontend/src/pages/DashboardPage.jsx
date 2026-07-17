import { useState } from 'react'
import Header from '../components/Header'
import { useNavigate } from 'react-router-dom'
import './DashboardPage.css'

const FEATURES = [
  {
    route: '/ingest',
    icon: '📥',
    title: 'Ingest Document',
    desc: 'Parse a PDF into versioned, structured nodes with SHA-256 tracking.',
    accent: '#4f6ef7',
    badge: 'Start Here',
    badgeClass: 'badge-primary',
  },
  {
    route: '/browse',
    icon: '📂',
    title: 'Browse Nodes',
    desc: 'Explore the hierarchical node tree, search content, and select nodes.',
    accent: '#0284c7',
    badge: 'Explorer',
    badgeClass: 'badge-info',
  },
  {
    route: '/selections',
    icon: '🗂️',
    title: 'Selections',
    desc: 'Create named groups of nodes to drive targeted test case generation.',
    accent: '#7c3aed',
    badge: 'Organise',
    badgeClass: 'badge-purple',
  },
  {
    route: '/generate',
    icon: '⚡',
    title: 'Generate Tests',
    desc: 'Use LLM intelligence to produce structured QA test cases from your content.',
    accent: '#d97706',
    badge: 'AI-Powered',
    badgeClass: 'badge-warning',
  },
  {
    route: '/staleness',
    icon: '🔍',
    title: 'Staleness Check',
    desc: 'SHA-256 hash diff — instantly know if your test cases need regeneration.',
    accent: '#16a34a',
    badge: 'Verify',
    badgeClass: 'badge-success',
  },
]

export default function DashboardPage() {
  const navigate = useNavigate()

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="CT200 Document Intelligence System — your end-to-end QA workflow"
      />

      {/* Hero */}
      <div className="dash-hero">
        <div className="dash-hero-content">
          <div className="badge badge-primary dash-hero-badge">Document Intelligence Platform</div>
          <h2 className="dash-hero-heading">
            Ingest → Browse → Select → Generate → Verify
          </h2>
          <p className="dash-hero-sub">
            Transform technical PDF documents into AI-powered test cases with full version tracking and staleness detection.
          </p>
          <div className="dash-hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/ingest')}>
              📥 Start Ingesting
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/browse')}>
              📂 Browse Documents
            </button>
          </div>
        </div>
        <div className="dash-hero-visual">
          <div className="dash-ring dash-ring-1" />
          <div className="dash-ring dash-ring-2" />
          <div className="dash-hero-glyph">CT</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { label: 'Workflow Steps', value: '5' },
          { label: 'Version Tracked', value: '∞' },
          { label: 'Hash Algorithm', value: 'SHA‑256' },
          { label: 'LLM Backend', value: 'GPT' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <h3 className="dash-section-title">All Features</h3>
      <div className="dash-features">
        {FEATURES.map(f => (
          <div
            key={f.route}
            id={`dash-feature-${f.route.slice(1)}`}
            className="dash-feature-card card"
            onClick={() => navigate(f.route)}
            style={{ cursor: 'pointer', '--accent': f.accent }}
          >
            <div className="dash-feature-icon">{f.icon}</div>
            <div>
              <div className="dash-feature-header">
                <div className="card-title">{f.title}</div>
                <span className={`badge ${f.badgeClass}`}>{f.badge}</span>
              </div>
              <div className="dash-feature-desc">{f.desc}</div>
            </div>
            <div className="dash-feature-arrow">→</div>
          </div>
        ))}
      </div>
    </div>
  )
}
