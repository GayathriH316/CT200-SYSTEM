import { useState } from 'react'
import Header from '../components/Header'
import { retrieveAndCheckStaleness } from '../api'
import { toast } from '../components/Toast'
import StatusBadge from '../components/StatusBadge'
import './StalenessPage.css'

export default function StalenessPage() {
  const [selId, setSelId] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleCheck(e) {
    e.preventDefault()
    if (!selId) return
    setLoading(true)
    setResult(null)
    try {
      const res = await retrieveAndCheckStaleness(parseInt(selId, 10))
      setResult(res)
      if (res.is_stale) {
        toast.error(`Selection ${selId} is STALE — ${res.changes_diff?.length ?? 0} change(s) detected`)
      } else {
        toast.success(`Selection ${selId} is fresh — no changes detected`)
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const testCases = result?.test_cases ?? []
  const changes = result?.changes_diff ?? []

  return (
    <div>
      <Header
        title="Staleness Check"
        subtitle="Verify if generated test cases are still valid against current document state"
        actions={result && <StatusBadge stale={result.is_stale} />}
      />

      {/* Check card */}
      <div className="card" style={{ maxWidth: 520, marginBottom: 24 }}>
        <div className="card-header">
          <span>🔍</span>
          <div>
            <div className="card-title">Check Staleness</div>
            <div className="card-subtitle">SHA-256 hash comparison against live database</div>
          </div>
        </div>

        <form onSubmit={handleCheck} className="flex gap-3" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label" htmlFor="stale-sel-id">Selection ID</label>
            <input
              id="stale-sel-id"
              className="form-input"
              type="number"
              min="1"
              placeholder="e.g. 3"
              value={selId}
              onChange={e => setSelId(e.target.value)}
            />
          </div>
          <button id="stale-check-btn" className="btn btn-primary" type="submit" disabled={loading || !selId}>
            {loading ? <><span className="spinner" /> Checking…</> : '🔍 Check'}
          </button>
        </form>
      </div>

      {/* Result */}
      {result && (
        <>
          {/* Summary banner */}
          <div className={`stale-banner ${result.is_stale ? 'stale-banner--stale' : 'stale-banner--fresh'}`}>
            <div className="stale-banner-icon">{result.is_stale ? '⚠️' : '✅'}</div>
            <div>
              <div className="stale-banner-title">
                {result.is_stale
                  ? `Document has changed — ${changes.length} node(s) affected`
                  : 'All nodes match — test cases are up to date'
                }
              </div>
              {result.generated_at && (
                <div className="stale-banner-sub">
                  Generated: {new Date(result.generated_at).toLocaleString()}
                </div>
              )}
            </div>
          </div>

          {/* Changes table */}
          {changes.length > 0 && (
            <div className="card mt-5">
              <div className="card-header">
                <span>🔄</span>
                <div>
                  <div className="card-title">Changed Nodes</div>
                  <div className="card-subtitle">{changes.length} node(s) with content drift</div>
                </div>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Logical Key</th>
                      <th>Status</th>
                      <th>Previous Hash</th>
                      <th>Current Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {changes.map((c, i) => (
                      <tr key={i}>
                        <td className="mono">{c.logical_key}</td>
                        <td>
                          <span className={`badge ${c.status === 'removed_from_document' ? 'badge-danger' : 'badge-warning'}`}>
                            {c.status === 'removed_from_document' ? '🗑 Removed' : '✏ Changed'}
                          </span>
                        </td>
                        <td className="mono text-xs text-muted">{c.previous_hash ? c.previous_hash.slice(0, 16) + '…' : '—'}</td>
                        <td className="mono text-xs text-muted">{c.current_hash ? c.current_hash.slice(0, 16) + '…' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Test cases quick view */}
          {testCases.length > 0 && (
            <div className="card mt-5">
              <div className="card-header">
                <span>📋</span>
                <div>
                  <div className="card-title">Associated Test Cases ({testCases.length})</div>
                  <div className="card-subtitle">The test cases generated from this selection</div>
                </div>
              </div>
              {testCases.map((tc, i) => (
                <div key={i} className="stale-tc-row">
                  <span className="badge badge-neutral">{i + 1}</span>
                  <span className="stale-tc-name">{tc.test_name || tc.title || `Test ${i + 1}`}</span>
                  {tc.priority && (
                    <span className={`badge ${tc.priority === 'High' ? 'badge-danger' : tc.priority === 'Medium' ? 'badge-warning' : 'badge-info'}`}>
                      {tc.priority}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
