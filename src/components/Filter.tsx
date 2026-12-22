'use client'
export function Select({ label, value, options, onChange }: { label: string; value: string; options: (string | [string, string])[]; onChange: (v: string) => void }) {
  return (
    <label className="field"><span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">すべて</option>
        {options.map((o) => { const [v, l] = typeof o === 'string' ? [o, o] : o; return <option key={v} value={v}>{l}</option> })}
      </select>
    </label>
  )
}
export function TextFilter({ value, placeholder, onChange }: { value: string; placeholder: string; onChange: (v: string) => void }) {
  return <input className="text-filter" type="search" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
}
export function Count({ n, total, unit, dirty, reset }: { n: number; total: number; unit: string; dirty: boolean; reset: () => void }) {
  return (
    <p className="count" role="status"><b>{n}</b> / {total}{unit}{dirty && <button type="button" onClick={reset}>条件をクリア</button>}</p>
  )
}
