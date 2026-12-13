import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDrives } from '../api/api';
import { BRANCHES, LOCATIONS } from '../mock/data';

const COLUMNS = [
  { key: 'company', label: 'Company' },
  { key: null, label: 'Role' },
  { key: null, label: 'Type' },
  { key: 'package', label: 'Package' },
  { key: 'cgpa', label: 'Min CGPA' },
  { key: 'deadline', label: 'Deadline' },
  { key: null, label: 'Status' },
  { key: null, label: '' },
];

function PackageCell({ drive }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="pkg" id={`pkg-${drive.id}`} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {drive.packageLpa} LPA
      {open && (
        <span className="tooltip" id={`pkg-tooltip-${drive.id}`} role="tooltip">
          <div><span>Base</span><b>{drive.ctc.base} LPA</b></div>
          <div><span>Bonus</span><b>{drive.ctc.bonus} LPA</b></div>
          <div><span>Other</span><b>{drive.ctc.other} LPA</b></div>
        </span>
      )}
    </span>
  );
}

export default function Drives() {
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState({
    search: '', branch: '', type: 'All', locations: [], eligibleOnly: false, sortBy: '', sortDir: 'asc',
  });
  const [pageSize, setPageSize] = useState('5');
  const [page, setPage] = useState(1);
  const [drives, setDrives] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setDrives(null);
    setError('');
    getDrives(filters).then((d) => live && setDrives(d)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [filters]);

  const update = (patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };

  const sortBy = (key) => {
    const dir = filters.sortBy === key && filters.sortDir === 'asc' ? 'desc' : 'asc';
    update({ sortBy: key, sortDir: dir });
  };

  const size = pageSize === 'all' ? Infinity : Number(pageSize);
  const total = drives?.length || 0;
  const pages = Math.max(1, Math.ceil(total / size));
  const start = (page - 1) * (size === Infinity ? 0 : size);
  const visible = drives ? drives.slice(start, size === Infinity ? undefined : start + size) : [];

  return (
    <main className="page">
      <span className="eyebrow">Placement season 2026–27</span>
      <h1 className="display" id="drives-heading">Open <em>drives</em></h1>
      <p className="lead">Filter by branch, location or job type. Hover a package to see the salary breakdown.</p>

      <form className="filters panel section" id="drive-filters" onSubmit={(e) => { e.preventDefault(); update({ search: searchText }); }}>
        <div className="field">
          <label className="label" htmlFor="drive-search">Search company or role</label>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <input id="drive-search" className="input" placeholder="e.g. HCLTech" value={searchText}
              onChange={(e) => setSearchText(e.target.value)} />
            <button type="submit" id="search-btn" className="btn-ghost" style={{ minHeight: '3rem' }}>Search</button>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="filter-branch">Branch</label>
          <select id="filter-branch" className="select" value={filters.branch} onChange={(e) => update({ branch: e.target.value })}>
            <option value="">All branches</option>
            {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="sort-by">Sort by</label>
          <select id="sort-by" className="select" value={filters.sortBy} onChange={(e) => update({ sortBy: e.target.value, sortDir: 'asc' })}>
            <option value="">Newest</option>
            <option value="company">Company (A–Z)</option>
            <option value="package">Package (low to high)</option>
            <option value="cgpa">Min CGPA (low to high)</option>
            <option value="deadline">Deadline (soonest)</option>
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="page-size">Rows per page</label>
          <select id="page-size" className="select" value={pageSize} onChange={(e) => { setPageSize(e.target.value); setPage(1); }}>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="all">All</option>
          </select>
        </div>
        <div className="filters__more">
          <div className="field">
            <span className="label">Job type</span>
            <div className="choices">
              {['All', 'Full-time', 'Internship'].map((t) => (
                <label key={t} className="choice">
                  <input type="radio" name="jobType" id={`type-${t.toLowerCase()}`} value={t}
                    checked={filters.type === t} onChange={() => update({ type: t })} />
                  {t}
                </label>
              ))}
            </div>
            <label className="choice" style={{ marginTop: '0.75rem', width: 'fit-content' }}>
              <input type="checkbox" id="eligible-only" checked={filters.eligibleOnly}
                onChange={(e) => update({ eligibleOnly: e.target.checked })} />
              Show only drives I'm eligible for
            </label>
          </div>
          <div className="field">
            <label className="label" htmlFor="filter-locations">Locations</label>
            <select id="filter-locations" multiple className="select" value={filters.locations}
              onChange={(e) => update({ locations: [...e.target.selectedOptions].map((o) => o.value) })}>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="span-3 row">
          <button type="button" id="clear-filters-btn" className="btn-ghost btn-ghost--sm"
            onClick={() => { setSearchText(''); setPageSize('5'); update({ search: '', branch: '', type: 'All', locations: [], eligibleOnly: false, sortBy: '', sortDir: 'asc' }); }}>
            Clear filters
          </button>
        </div>
      </form>

      <section className="panel" style={{ marginTop: '1.25rem' }}>
        {error && <p className="notice notice--error" id="drives-error">{error}</p>}
        {!drives && !error && <div className="loader" id="drives-loading" style={{ paddingLeft: '1.5rem' }}>Loading drives…</div>}
        {drives && (
          <div className="table-wrap">
            <table className="table" id="drives-table">
              <thead>
                <tr>
                  {COLUMNS.map((c, i) => (
                    <th key={i} aria-sort={c.key && filters.sortBy === c.key ? (filters.sortDir === 'asc' ? 'ascending' : 'descending') : undefined}>
                      {c.key ? (
                        <button type="button" id={`sort-${c.key}`} onClick={() => sortBy(c.key)}>
                          {c.label} {filters.sortBy === c.key ? (filters.sortDir === 'asc' ? '↑' : '↓') : ''}
                        </button>
                      ) : c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((d) => (
                  <tr key={d.id} id={`drive-row-${d.id}`} data-company={d.company}>
                    <td className="company">{d.company}</td>
                    <td>{d.role}</td>
                    <td>{d.type}</td>
                    <td><PackageCell drive={d} /></td>
                    <td>{d.minCgpa.toFixed(1)}</td>
                    <td>{d.deadline}</td>
                    <td>
                      <span id={`drive-status-${d.id}`}>
                        {d.myStatus ? <span className={`badge badge--${d.myStatus.replace(' ', '-')}`}>{d.myStatus === 'Selected' ? 'Offer received' : d.myStatus}</span>
                          : d.closed ? <span className="badge badge--bad">Closed</span>
                          : d.eligible ? <span className="badge badge--ok">Eligible</span>
                          : <span className="badge">Not eligible</span>}
                      </span>
                    </td>
                    <td><Link to={`/drives/${d.id}`} id={`view-drive-${d.id}`} className="btn-ghost btn-ghost--sm">View</Link></td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr><td colSpan={COLUMNS.length} id="no-drives" className="muted">No drives match these filters.</td></tr>
                )}
              </tbody>
            </table>
            <div className="pager">
              <span id="drives-count">
                {total === 0 ? 'No drives' : `Showing ${start + 1}–${Math.min(start + visible.length, total)} of ${total} drives`}
              </span>
              <div className="row">
                <button type="button" id="prev-page-btn" className="btn-ghost btn-ghost--sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span id="page-indicator">Page {page} of {pages}</span>
                <button type="button" id="next-page-btn" className="btn-ghost btn-ghost--sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
