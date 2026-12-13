import { Link } from 'react-router-dom';
import { getLiveDrivesForAdmin } from '../../api/api';
import useLive from '../../hooks/useLive';

const STATUS = {
  live: { text: 'Live now', cls: 'badge live-pill' },
  planned: { text: 'Planned', cls: 'badge badge--Under-review' },
  ended: { text: 'Ended', cls: 'badge' },
  none: { text: 'Not planned', cls: 'badge badge--Applied' },
};

// Officer: every drive day, live first.
export default function LiveList() {
  const { data: drives, error } = useLive(getLiveDrivesForAdmin, [], 5000);
  const live = drives?.filter((d) => d.status === 'live') || [];

  return (
    <main className="page">
      <h1 className="display" id="live-heading">Drive day</h1>
      <p className="lead">Run interview rounds on the day: call candidates into rooms, record results, and keep the hall screen and every student's phone up to date.</p>

      {error && <p className="notice notice--error" id="live-error">{error}</p>}
      {!drives && !error && <div className="loader" id="live-loading">Loading drive days…</div>}

      <LiveNow drives={live} />

      {drives && (
        <section className="panel section">
          <h2 className="h2">All drive days</h2>
          <div className="table-wrap">
            <table className="table" id="live-table">
              <thead>
                <tr><th>Company and role</th><th>Day</th><th>Shortlisted</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {drives.map((d) => (
                  <tr key={d.id} id={`live-row-${d.id}`}>
                    <td><b>{d.company}</b><div className="muted small">{d.role}</div></td>
                    <td>{d.date || '–'}</td>
                    <td>{d.shortlisted}</td>
                    <td><span className={STATUS[d.status].cls}>{STATUS[d.status].text}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/admin/live/${d.id}`} className="btn-ghost btn-ghost--sm" id={`live-open-${d.id}`}>
                        {d.status === 'none' ? 'Plan day' : d.status === 'planned' ? 'Edit plan' : d.status === 'live' ? 'Control room' : 'Summary'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

// "Live now" banner: on this page and on the officer dashboard.
export function LiveNow({ drives }) {
  return drives.map((d) => (
    <section className="panel live-hero" key={d.id} id={`live-now-${d.id}`}>
      <div>
        <span className="live-pill badge">Live now</span>
        <h2 className="live-hero__title">{d.company} drive day <span className="muted">· {d.role}</span></h2>
        <p className="muted">{d.active} candidates still in the building · {d.selected} offers made so far</p>
      </div>
      <div className="row">
        <button type="button" className="btn-ghost" id={`open-board-${d.id}`} onClick={() => window.open(`/board/${d.id}`, '_blank')}>Hall screen ↗</button>
        <Link to={`/admin/live/${d.id}`} className="btn" id={`open-control-${d.id}`}>Open control room</Link>
      </div>
    </section>
  ));
}
