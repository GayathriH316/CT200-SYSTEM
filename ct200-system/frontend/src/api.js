// ──────────────────────────────────────────────────────
//  CT200 API Client — all calls to FastAPI backend
// ──────────────────────────────────────────────────────

const BASE = '/api'

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

// ── Ingest ───────────────────────────────────────────
export const ingestDocument = (documentName, pdfPath) =>
  req(`/ingest?document_name=${encodeURIComponent(documentName)}&pdf_path=${encodeURIComponent(pdfPath)}`, { method: 'POST' })

// ── Browse ───────────────────────────────────────────
export const listSections = (documentName, version) => {
  const q = version !== undefined ? `?version=${version}` : ''
  return req(`/documents/${encodeURIComponent(documentName)}/sections${q}`)
}

export const getNode = (nodeId) =>
  req(`/nodes/${nodeId}`)

export const getNodeChildren = (nodeId) =>
  req(`/nodes/${nodeId}/children`)

export const searchNodes = (documentName, query, version) => {
  const params = new URLSearchParams({ q: query })
  if (version !== undefined) params.set('version', version)
  return req(`/documents/${encodeURIComponent(documentName)}/search?${params}`)
}

export const getNodeDiff = (nodeId, toVersion) =>
  req(`/nodes/${nodeId}/diff?to_version=${toVersion}`)

// ── Selections ───────────────────────────────────────
export const createSelection = (name, nodeIds) =>
  req('/selections', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, node_ids: nodeIds })
  })

export const getSelection = (selectionId) =>
  req(`/selections/${selectionId}`)

// ── Generation ───────────────────────────────────────
export const generateTestCases = (selectionId, forceRegenerate = false) =>
  req(`/selections/${selectionId}/generate?force_regenerate=${forceRegenerate}`, { method: 'POST' })

// ── Staleness ────────────────────────────────────────
export const retrieveAndCheckStaleness = (selectionId) =>
  req(`/selections/${selectionId}/retrieval`)
