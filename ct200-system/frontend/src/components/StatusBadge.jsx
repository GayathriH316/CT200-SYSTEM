export default function StatusBadge({ stale }) {
  if (stale) {
    return <span className="badge badge-warning">⚠ Stale</span>
  }
  return <span className="badge badge-success">✓ Fresh</span>
}
