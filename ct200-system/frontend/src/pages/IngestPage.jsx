import { useState } from 'react'
import Header from '../components/Header'
import { ingestDocument } from '../api'
import { toast } from '../components/Toast'
import './IngestPage.css'

export default function IngestPage() {
  const [docName, setDocName] = useState('')
  const [pdfPath, setPdfPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!docName.trim() || !pdfPath.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const res = await ingestDocument(docName.trim(), pdfPath.trim())
      setResult(res)
      toast.success(`"${docName}" ingested as Version ${res.version_number}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Header
        title="Ingest Document"
        subtitle="Parse a PDF into versioned, searchable nodes"
      />

      {/* Hero banner */}
      <div className="ingest-hero">
        <div className="ingest-hero-icon">📥</div>
        <div>
          <h2 className="ingest-hero-title">Upload & Parse PDF</h2>
          <p className="ingest-hero-desc">
            Point the system to a PDF file on disk. CT200 will extract all text,
            parse it into a hierarchical node tree, and create a new document version.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-header">
          <span style={{ fontSize: '1.1rem' }}>📄</span>
          <div>
            <div className="card-title">Document Details</div>
            <div className="card-subtitle">Enter document name and PDF file path</div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="doc-name">Document Name</label>
            <input
              id="doc-name"
              className="form-input"
              placeholder='e.g. "CT200_Spec_v2"'
              value={docName}
              onChange={e => setDocName(e.target.value)}
              required
            />
            <span className="form-hint">A unique, human-readable identifier for this document.</span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pdf-path">PDF File Path</label>
            <input
              id="pdf-path"
              className="form-input"
              placeholder='e.g. C:\Documents\spec.pdf'
              value={pdfPath}
              onChange={e => setPdfPath(e.target.value)}
              required
            />
            <span className="form-hint">Absolute path to the PDF on the server filesystem.</span>
          </div>

          <button
            id="ingest-submit-btn"
            className="btn btn-primary btn-lg"
            type="submit"
            disabled={loading || !docName || !pdfPath}
          >
            {loading
              ? <><span className="spinner" /> Processing…</>
              : <><span>📥</span> Ingest Document</>
            }
          </button>
        </form>
      </div>

      {/* Result */}
      {result && (
        <div className="ingest-result card mt-5">
          <div className="ingest-result-check">✅</div>
          <div>
            <div className="ingest-result-title">Ingestion Successful</div>
            <div className="ingest-result-msg">{result.message}</div>
            <div className="ingest-result-meta">
              <span className="badge badge-primary">Version {result.version_number}</span>
              <span className="badge badge-neutral">Doc ID: {result.document_id}</span>
            </div>
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="ingest-steps mt-6">
        {[
          { n: '1', title: 'Open PDF', desc: 'PyMuPDF extracts all text pages' },
          { n: '2', title: 'Parse Structure', desc: 'Hierarchical Markdown parser builds node tree' },
          { n: '3', title: 'Version Tracking', desc: 'SHA-256 hashes detect future changes' },
          { n: '4', title: 'Ready to Browse', desc: 'Navigate, select, and generate test cases' },
        ].map(s => (
          <div className="ingest-step" key={s.n}>
            <div className="ingest-step-num">{s.n}</div>
            <div className="ingest-step-title">{s.title}</div>
            <div className="ingest-step-desc">{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
