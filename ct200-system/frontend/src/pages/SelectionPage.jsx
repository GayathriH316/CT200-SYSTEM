import { useState } from 'react'
import Header from '../components/Header'
import { createSelection, getSelection } from '../api'
import { toast } from '../components/Toast'
import './SelectionPage.css'

export default function SelectionPage() {
  const [tab, setTab] = useState('create')

  // Create state
  const [name, setName] = useState('')
  const [nodeIdsRaw, setNodeIdsRaw] = useState('')
  const [creating, setCreating] = useState(false)
  const [createdResult, setCreatedResult] = useState(null)

  // Lookup state
  const [lookupId, setLookupId] = useState('')
  const [lookupResult, setLookupResult] = useState(null)
  const [looking, setLooking] = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    const ids = nodeIdsRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
    if (!name.trim() || ids.length === 0) return
    setCreating(true)
    try {
      const res = await createSelection(name.trim(), ids)
      setCreatedResult(res)
      toast.success(`Selection "${res.name}" created with ID ${res.id}`)
      setName('')
      setNodeIdsRaw('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleLookup(e) {
    e.preventDefault()
    if (!lookupId) return
    setLooking(true)
    setLookupResult(null)
    try {
      const res = await getSelection(parseInt(lookupId, 10))
      setLookupResult(res)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLooking(false)
    }
  }

  return (
    <div>
      <Header
        title="Selections"
        subtitle="Create named node selections to group content for test generation"
      />

      {/* Tabs */}
      <div className="tabs">
        <button
          id="tab-create"
          className={`tab-btn ${tab === 'create' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('create')}
        >
          ➕ Create Selection
        </button>
        <button
          id="tab-lookup"
          className={`tab-btn ${tab === 'lookup' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('lookup')}
        >
          🔎 Lookup Selection
        </button>
      </div>

      {/* Create Selection */}
      {tab === 'create' && (
        <div className="card" style={{ maxWidth: 620, marginTop: 20 }}>
          <div className="card-header">
            <span>🗂️</span>
            <div>
              <div className="card-title">New Selection</div>
              <div className="card-subtitle">Pin a set of nodes to generate test cases from</div>
            </div>
          </div>

          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label" htmlFor="sel-name">Selection Name</label>
              <input
                id="sel-name"
                className="form-input"
                placeholder='e.g. "Authentication Requirements"'
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="sel-nodes">Node IDs (comma separated)</label>
              <input
                id="sel-nodes"
                className="form-input"
                placeholder='e.g. 1, 4, 7, 12'
                value={nodeIdsRaw}
                onChange={e => setNodeIdsRaw(e.target.value)}
                required
              />
              <span className="form-hint">
                Get node IDs from the Browser page by selecting nodes.
              </span>
            </div>

            <button
              id="sel-create-btn"
              className="btn btn-primary"
              type="submit"
              disabled={creating || !name || !nodeIdsRaw}
            >
              {creating
                ? <><span className="spinner" /> Creating…</>
                : '🗂️ Create Selection'
              }
            </button>
          </form>

          {createdResult && (
            <div className="sel-result mt-5">
              <div className="sel-result-header">
                <span className="badge badge-success">✓ Created</span>
                <span className="badge badge-primary">ID: {createdResult.id}</span>
              </div>
              <div className="sel-result-name">{createdResult.name}</div>
              <div className="sel-result-nodes">
                {createdResult.node_ids.map(id => (
                  <span key={id} className="badge badge-neutral">Node #{id}</span>
                ))}
              </div>
              <p className="text-sm text-muted mt-4">
                Use Selection ID <strong>{createdResult.id}</strong> in the Generate Tests page.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Lookup Selection */}
      {tab === 'lookup' && (
        <div className="card" style={{ maxWidth: 620, marginTop: 20 }}>
          <div className="card-header">
            <span>🔎</span>
            <div>
              <div className="card-title">Lookup Selection</div>
              <div className="card-subtitle">Retrieve an existing selection by ID</div>
            </div>
          </div>

          <form onSubmit={handleLookup} className="flex gap-3" style={{ alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label" htmlFor="lookup-id">Selection ID</label>
              <input
                id="lookup-id"
                className="form-input"
                type="number"
                min="1"
                placeholder="e.g. 3"
                value={lookupId}
                onChange={e => setLookupId(e.target.value)}
              />
            </div>
            <button id="lookup-btn" className="btn btn-primary" type="submit" disabled={looking || !lookupId}>
              {looking ? <><span className="spinner" /> Looking up…</> : '🔎 Lookup'}
            </button>
          </form>

          {lookupResult && (
            <div className="sel-result mt-5">
              <div className="sel-result-header">
                <span className="badge badge-info">ID: {lookupResult.id}</span>
              </div>
              <div className="sel-result-name">{lookupResult.name}</div>
              <div className="sel-result-nodes">
                {lookupResult.node_ids.map(id => (
                  <span key={id} className="badge badge-neutral">Node #{id}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
