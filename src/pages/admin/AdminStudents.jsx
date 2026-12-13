import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudents } from '../../api/api';
import { BRANCHES } from '../../mock/data';

export default function AdminStudents() {
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState({ search: '', branch: '', placement: '' });
  const [students, setStudents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setStudents(null);
    getStudents(filters).then(setStudents).catch((e) => setError(e.message));
  }, [filters]);

  return (
    <main className="page">
      <span className="eyebrow">Records</span>
      <h1 className="display" id="admin-students-heading">All <em>students</em></h1>
      <p className="lead">Every registered student with their academic record and placement status. Open a student to correct their CGPA or backlogs.</p>

      <form className="panel section grid-3" id="student-filters" style={{ alignItems: 'end' }}
        onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, search: searchText }); }}>
        <div className="field">
          <label className="label" htmlFor="student-search">Search name or roll number</label>
          <input id="student-search" className="input" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="student-branch">Branch</label>
          <select id="student-branch" className="select" value={filters.branch} onChange={(e) => setFilters({ ...filters, branch: e.target.value })}>
            <option value="">All branches</option>
            {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="field">
          <span className="label">Placement</span>
          <div className="choices">
            {[['', 'All'], ['placed', 'Placed'], ['unplaced', 'Not placed']].map(([v, l]) => (
              <label key={l} className="choice">
                <input type="radio" name="placement" id={`placement-${v || 'all'}`} checked={filters.placement === v}
                  onChange={() => setFilters({ ...filters, placement: v })} />
                {l}
              </label>
            ))}
          </div>
        </div>
      </form>

      <section className="panel" style={{ marginTop: '1.25rem' }}>
        {error && <p className="notice notice--error" id="students-error">{error}</p>}
        {!students && !error && <div className="loader" id="students-loading" style={{ paddingLeft: '1.5rem' }}>Loading students…</div>}
        {students && (
          <div className="table-wrap">
            <table className="table" id="students-table">
              <thead>
                <tr><th>Student</th><th>Roll no</th><th>Branch</th><th>CGPA</th><th>Backlogs</th><th>Applications</th><th>Placement</th></tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} id={`student-row-${s.id}`} data-roll={s.roll}>
                    <td className="company"><Link to={`/admin/students/${s.id}`} id={`student-open-${s.id}`}>{s.name}</Link><div className="muted small">{s.email}</div></td>
                    <td>{s.roll}</td>
                    <td>{s.branch}</td>
                    <td>{s.cgpa.toFixed(2)}</td>
                    <td>{s.backlogs}</td>
                    <td>{s.applications}</td>
                    <td>
                      {s.placed
                        ? <span className="badge badge--ok" id={`student-placed-${s.id}`}>{s.currentOfferLpa} LPA{s.placedAt ? ` · ${s.placedAt}` : ''}</span>
                        : <span className="badge" id={`student-placed-${s.id}`}>Not placed</span>}
                    </td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan={7} className="muted" id="no-students">No students match.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
