import { useState, useCallback } from 'react'

// ── Toast Context ─────────────────────────────────────
let _addToast = null
export const toast = {
  success: (msg) => _addToast?.({ type: 'success', msg }),
  error:   (msg) => _addToast?.({ type: 'error',   msg }),
  info:    (msg) => _addToast?.({ type: 'info',     msg }),
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  _addToast = useCallback((t) => {
    const id = Date.now()
    setToasts(prev => [...prev, { ...t, id }])
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000)
  }, [])

  const icons = { success: '✅', error: '❌', info: 'ℹ️' }

  return (
    <>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{icons[t.type]}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </>
  )
}
