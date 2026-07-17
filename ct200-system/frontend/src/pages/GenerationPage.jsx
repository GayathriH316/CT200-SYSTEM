import { useState } from 'react'
import Header from '../components/Header'
import { generateTestCases } from '../api'
import { toast } from '../components/Toast'
import './GenerationPage.css'

function TestCaseCard({ tc, index }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="tc-card card">
      <div className="tc-card-header" onClick={() => setOpen(o => !o)}>
        <div className="tc-index">{index + 1}</div>
        <div className="tc-title-wrap">
          <div className="tc-title">{tc.test_name || tc.title || `Test Case ${index + 1}`}</div>
          <div className="tc-meta">
            {tc.type && <span className="badge badge-purple">{tc.type}</span>}
            {tc.priority && <span className={`badge ${tc.priority === 'High' ? 'badge-danger' : tc.priority === 'Medium' ? 'badge-warning' : 'badge-info'}`}>{tc.priority}</span>}
          </div>
        </div>
        <span className="tc-toggle">{open ? '▾' : '▸'}</span>
      </div>

      {open && (
        <div className="tc-body">
          {tc.objective && (
            <div className="tc-section">
              <div className="tc-section-label">Objective</div>
              <div className="tc-section-text">{tc.objective}</div>
            </div>
          )}
          {tc.preconditions && (
            <div className="tc-section">
              <div className="tc-section-label">Preconditions</div>
              <div className="tc-section-text">{tc.preconditions}</div>
            </div>
          )}
          {tc.steps && (
            <div className="tc-section">
              <div className="tc-section-label">Steps</div>
              {Array.isArray(tc.steps)
                ? <ol className="tc-steps">{tc.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                : <div className="tc-section-text">{tc.steps}</div>
              }
            </div>
          )}
          {tc.expected_result && (
            <div className="tc-section">
              <div className="tc-section-label">Expected Result</div>
              <div className="tc-section-text tc-expected">{tc.expected_result}</div>
            </div>
          )}
          {tc.coverage_note && (
            <div className="tc-section">
              <div className="tc-section-label">Coverage Note</div>
              <div className="tc-section-text">{tc.coverage_note}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function GenerationPage() {
  const [selId, setSelId] = useState('')
  const [force, setForce] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleGenerate(e) {
    e.preventDefault()
    if (!selId) return
    setLoading(true)
    setResult(null)
    try {
      const res = await generateTestCases(parseInt(selId, 10), force)
      setResult(res)
      const count = res.test_cases?.length ?? '?'
      toast.success(`Generated ${count} test case${count !== 1 ? 's' : ''}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const testCases = result?.test_cases ?? []

  return (
    <div>
      <Header
        title="Generate Test Cases"
        subtitle="Trigger LLM generation and view structured QA test cases"
        actions={
          testCases.length > 0 && (
            <span className="badge badge-success">
              {testCases.length} test cases
            </span>
          )
        }
      />

      {/* Control card */}
      <div className="card" style={{ maxWidth: 560, marginBottom: 24 }}>
        <div className="card-header">
          <span>⚡</span>
          <div>
            <div className="card-title">Generate</div>
            <div className="card-subtitle">Provide a selection ID to start LLM generation</div>
          </div>
        </div>

        <form onSubmit={handleGenerate}>
          <div className="form-group">
            <label className="form-label" htmlFor="gen-sel-id">Selection ID</label>
            <input
              id="gen-sel-id"
              className="form-input"
              type="number"
              min="1"
              placeholder="e.g. 3"
              value={selId}
              onChange={e => setSelId(e.target.value)}
              required
            />
          </div>

          <div className="checkbox-item" style={{ marginBottom: 20 }} onClick={() => setForce(f => !f)}>
            <input id="gen-force" type="checkbox" checked={force} onChange={() => {}} />
            <div>
              <div className="form-label" style={{ cursor: 'pointer' }}>Force Regenerate</div>
              <div className="form-hint">Bypass cache — call LLM even if results exist</div>
            </div>
          </div>

          <button
            id="gen-submit-btn"
            className="btn btn-primary btn-lg"
            type="submit"
            disabled={loading || !selId}
          >
            {loading
              ? <><span className="spinner" /> Generating…</>
              : <><span>⚡</span> Generate Test Cases</>
            }
          </button>
        </form>
      </div>

      {/* Loading animation */}
      {loading && (
        <div className="gen-loading-state card">
          <div className="gen-pulse-ring" />
          <div>
            <div className="gen-loading-title">AI is generating test cases…</div>
            <div className="gen-loading-sub">This may take a few seconds. LLM is analysing your document nodes.</div>
          </div>
        </div>
      )}

      {/* Status */}
      {result && !loading && (
        <div className="gen-status-bar card mb-4">
          <span className="badge badge-success">✓ {result.status}</span>
          {result.message && <span className="text-sm text-muted">{result.message}</span>}
          {result.generation_id && (
            <span className="badge badge-neutral">Gen ID: {result.generation_id}</span>
          )}
        </div>
      )}

      {/* Test Cases */}
      {testCases.length > 0 && (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-value">{testCases.length}</div>
              <div className="stat-label">Total Tests</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{testCases.filter(t => t.priority === 'High').length}</div>
              <div className="stat-label">High Priority</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{[...new Set(testCases.map(t => t.type).filter(Boolean))].length}</div>
              <div className="stat-label">Test Types</div>
            </div>
          </div>

          <div className="tc-list">
            {testCases.map((tc, i) => (
              <TestCaseCard key={i} tc={tc} index={i} />
            ))}
          </div>
        </>
      )}

      {result && testCases.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <h3>No test cases returned</h3>
          <p>The generation completed but returned no structured test cases. Try force regenerating.</p>
        </div>
      )}
    </div>
  )
}
