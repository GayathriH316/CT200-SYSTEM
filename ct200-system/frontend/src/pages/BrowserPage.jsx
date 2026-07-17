import { useState, useCallback } from 'react'
import Header from '../components/Header'
import { listSections, getNodeChildren, getNode, searchNodes } from '../api'
import { toast } from '../components/Toast'
import './BrowserPage.css'

function NodeTree({ node, depth = 0, selectedIds, onToggleSelect }) {
  const [open, setOpen] = useState(false)
  const [children, setChildren] = useState(null)
  const [loading, setLoading] = useState(false)
  const isSelected = selectedIds.has(node.id)

  async function toggle() {
    if (!open && children === null) {
      setLoading(true)
      try {
        const kids = await getNodeChildren(node.id)
        setChildren(kids)
      } catch {
        setChildren([])
      } finally {
        setLoading(false)
      }
    }
    setOpen(o => !o)
  }

  const hasChildren = node.has_children ?? true

  return (
    <div className="tree-node" style={{ marginLeft: depth > 0 ? 0 : 0 }}>
      <div
        className={`tree-node-header ${isSelected ? 'selected' : ''}`}
        onClick={toggle}
      >
        <span className="tree-expand">
          {loading ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} />
            : hasChildren ? (open ? '▾' : '▸') : '·'}
        </span>
        <span className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '2px 7px' }}>
          #{node.id}
        </span>
        <span className="tree-heading">{node.heading || '(no heading)'}</span>
        <button
          id={`select-node-${node.id}`}
          className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
          style={{ marginLeft: 'auto', flexShrink: 0 }}
          onClick={e => { e.stopPropagation(); onToggleSelect(node) }}
        >
          {isSelected ? '✓ Selected' : '+ Select'}
        </button>
      </div>

      {open && (
        <>
          {node.body && (
            <div className="tree-node-body">
              {node.body.length > 300 ? node.body.slice(0, 300) + '…' : node.body}
            </div>
          )}
          {children && children.length > 0 && (
            <div className="tree-children">
              {children.map(c => (
                <NodeTree
                  key={c.id}
                  node={c}
                  depth={depth + 1}
                  selectedIds={selectedIds}
                  onToggleSelect={onToggleSelect}
                />
              ))}
            </div>
          )}
          {children && children.length === 0 && !node.body && (
            <div className="tree-node-body" style={{ color: 'var(--clr-text3)', fontStyle: 'italic' }}>
              No child nodes.
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function BrowserPage() {
  const [docName, setDocName] = useState('')
  const [sections, setSections] = useState(null)
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching] = useState(false)
  const [selectedNodes, setSelectedNodes] = useState(new Map())

  async function loadDoc(e) {
    e.preventDefault()
    if (!docName.trim()) return
    setLoading(true)
    setSearchResults(null)
    setSections(null)
    try {
      const data = await listSections(docName.trim())
      setSections(data)
      toast.info(`Loaded ${data.length} top-level sections`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim() || !docName.trim()) return
    setSearching(true)
    try {
      const data = await searchNodes(docName.trim(), query.trim())
      setSearchResults(data)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSearching(false)
    }
  }

  function toggleSelect(node) {
    setSelectedNodes(prev => {
      const next = new Map(prev)
      if (next.has(node.id)) next.delete(node.id)
      else next.set(node.id, node)
      return next
    })
  }

  const selectedIds = new Set(selectedNodes.keys())

  return (
    <div>
      <Header
        title="Document Browser"
        subtitle="Explore nodes, search content, and build selections"
        actions={
          selectedNodes.size > 0 && (
            <span className="badge badge-primary">
              {selectedNodes.size} node{selectedNodes.size > 1 ? 's' : ''} selected
            </span>
          )
        }
      />

      {/* Load Document */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span>📂</span>
          <div className="card-title">Load Document</div>
        </div>
        <form onSubmit={loadDoc} className="flex gap-3" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label" htmlFor="browse-doc-name">Document Name</label>
            <input
              id="browse-doc-name"
              className="form-input"
              placeholder="Enter document name..."
              value={docName}
              onChange={e => setDocName(e.target.value)}
            />
          </div>
          <button id="browse-load-btn" className="btn btn-primary" type="submit" disabled={loading || !docName}>
            {loading ? <><span className="spinner" /> Loading…</> : '📂 Load'}
          </button>
        </form>
      </div>

      {/* Search bar */}
      {sections && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSearch} className="flex gap-3" style={{ alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label" htmlFor="browse-search">Search Nodes</label>
              <input
                id="browse-search"
                className="form-input"
                placeholder="Search headings and content..."
                value={query}
                onChange={e => { setQuery(e.target.value); setSearchResults(null) }}
              />
            </div>
            <button id="browse-search-btn" className="btn btn-secondary" type="submit" disabled={searching || !query}>
              {searching ? <><span className="spinner" /> Searching…</> : '🔍 Search'}
            </button>
            {searchResults && (
              <button className="btn btn-ghost" type="button" onClick={() => { setSearchResults(null); setQuery('') }}>
                ✕ Clear
              </button>
            )}
          </form>
        </div>
      )}

      {/* Search results */}
      {searchResults && (
        <div className="card mb-4">
          <div className="card-header">
            <span>🔍</span>
            <div>
              <div className="card-title">Search Results</div>
              <div className="card-subtitle">{searchResults.length} matches for "{query}"</div>
            </div>
          </div>
          {searchResults.length === 0
            ? <div className="empty-state"><div className="empty-state-icon">🔍</div><h3>No results</h3><p>Try a different search term</p></div>
            : searchResults.map(n => (
              <div key={n.id} className="tree-node" style={{ marginBottom: 8 }}>
                <div className={`tree-node-header ${selectedIds.has(n.id) ? 'selected' : ''}`}>
                  <span className="badge badge-info">#{n.id}</span>
                  <span className="tree-heading">{n.heading}</span>
                  <button
                    className={`btn btn-sm ${selectedIds.has(n.id) ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ marginLeft: 'auto' }}
                    onClick={() => toggleSelect(n)}
                  >
                    {selectedIds.has(n.id) ? '✓ Selected' : '+ Select'}
                  </button>
                </div>
                {n.body && <div className="tree-node-body">{n.body.slice(0, 200)}…</div>}
              </div>
            ))
          }
        </div>
      )}

      {/* Node Tree */}
      {sections && !searchResults && (
        <div className="card">
          <div className="card-header">
            <span>🌲</span>
            <div>
              <div className="card-title">Node Tree — {docName}</div>
              <div className="card-subtitle">{sections.length} top-level sections</div>
            </div>
          </div>
          {sections.length === 0
            ? <div className="empty-state"><div className="empty-state-icon">📄</div><h3>No sections</h3><p>This document has no parsed nodes yet.</p></div>
            : sections.map(s => (
              <NodeTree
                key={s.id}
                node={s}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
              />
            ))
          }
        </div>
      )}

      {/* Selection panel */}
      {selectedNodes.size > 0 && (
        <div className="selection-panel card mt-5">
          <div className="card-header">
            <span>🗂️</span>
            <div className="card-title">Selected Nodes ({selectedNodes.size})</div>
          </div>
          <div className="selected-chips">
            {[...selectedNodes.values()].map(n => (
              <span key={n.id} className="selected-chip">
                #{n.id} {n.heading?.slice(0, 30)}
                <button onClick={() => toggleSelect(n)}>✕</button>
              </span>
            ))}
          </div>
          <div className="text-sm text-muted mt-4" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>ℹ️</span>
            Go to <strong>Selections</strong> page to save these as a named selection.
          </div>
        </div>
      )}
    </div>
  )
}
