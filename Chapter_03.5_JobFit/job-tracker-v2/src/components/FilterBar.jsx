import { SOURCES, WORK_MODES, PRIORITIES } from '../db/index.js'

export default function FilterBar({ filters, onFiltersChange, query, onQueryChange, knownLocations, knownResumes }) {
  function update(key, value) {
    onFiltersChange({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="relative min-w-[13rem] flex-1">
        <label htmlFor="search" className="sr-only">Search</label>
        <input
          id="search"
          type="search"
          className="field py-1.5 pl-8 text-[12.5px]"
          placeholder="Search company, role, notes…"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <svg className="pointer-events-none absolute left-2.5 top-2.5 text-plum-900/35" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
      </div>

      <select aria-label="Filter by source" className="field w-auto py-1.5 text-[11px]" value={filters.source} onChange={(e) => update('source', e.target.value)}>
        <option value="all">All sources</option>
        {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select aria-label="Filter by priority" className="field w-auto py-1.5 text-[11px]" value={filters.priority} onChange={(e) => update('priority', e.target.value)}>
        <option value="all">All priorities</option>
        {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <select aria-label="Filter by resume" className="field w-auto py-1.5 text-[11px]" value={filters.resume} onChange={(e) => update('resume', e.target.value)}>
        <option value="all">All resumes</option>
        {knownResumes.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <select aria-label="Filter by work mode" className="field w-auto py-1.5 text-[11px]" value={filters.workMode} onChange={(e) => update('workMode', e.target.value)}>
        <option value="all">All work modes</option>
        {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>
      <input
        aria-label="Filter by location"
        list="filter-locations"
        className="field w-32 py-1.5 text-[11px]"
        placeholder="Location…"
        value={filters.location === 'all' ? '' : filters.location}
        onChange={(e) => update('location', e.target.value || 'all')}
      />
      <datalist id="filter-locations">
        {knownLocations.map((loc) => <option key={loc} value={loc} />)}
      </datalist>
      <label className="chip cursor-pointer gap-1.5 border border-plum-900/15 bg-white/70 py-1.5 text-plum-900/70 dark:border-white/12 dark:bg-white/[0.04] dark:text-cream-100/70">
        <input type="checkbox" className="h-3 w-3 accent-[var(--color-mint-500)]" checked={filters.remoteOnly} onChange={(e) => update('remoteOnly', e.target.checked)} />
        Remote only
      </label>
    </div>
  )
}
