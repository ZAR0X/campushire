import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyLive, getStudentHome } from '../api/api';
import useLive from '../hooks/useLive';
import LiveCard from '../components/LiveCard';

const fmt = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

// Student landing page: what needs attention right now.
export default function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { data: liveDays } = useLive(getMyLive, [], 3000);
  const today = liveDays?.filter((d) => d.status === 'live') || [];

  useEffect(() => { getStudentHome().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <main className="page"><p className="notice notice--error" id="home-error">{error}</p></main>;
  if (!data) return <main className="page"><div className="loader" id="home-loading">Loading your dashboard…</div></main>;

  const { student, counts, pendingOffers, nextInterview, closingSoon } = data;

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">{student.roll} · {student.branch}</span>
          <h1 className="display" id="home-heading">Hi, <em>{student.name.split(' ')[0]}</em></h1>
          <p className="lead">
            {student.currentOfferLpa != null
              ? `You have accepted an offer of ${student.currentOfferLpa} LPA. You can still apply to drives that pay 1.5× more.`
              : 'Here is where your placement stands today.'}
          </p>
        </div>
        <div className="row">
          <Link to="/applications" id="home-applications-btn" className="btn-ghost">My applications</Link>
          <Link to="/drives" id="home-browse-btn" className="btn">Browse all drives</Link>
        </div>
      </div>

      {today.length > 0 && <div className="live-stack" style={{ marginTop: 20 }}>{today.map((d) => <LiveCard key={d.driveId} day={d} />)}</div>}

      {pendingOffers.length > 0 && (
        <div className="notice notice--ok offer-banner" id="offer-banner" style={{ marginTop: 20 }}>
          <b>You have {pendingOffers.length === 1 ? 'an offer' : `${pendingOffers.length} offers`} waiting:</b>{' '}
          {pendingOffers.map((o) => `${o.company} (${o.packageLpa} LPA)`).join(', ')}.{' '}
          <Link to="/applications" id="offer-banner-link"><b>Accept or decline →</b></Link>
        </div>
      )}

      <dl className="stats">
        <div className="panel stat"><dt>Active applications</dt><dd id="home-active">{counts.active}</dd></div>
        <div className="panel stat"><dt>Shortlisted</dt><dd id="home-shortlisted">{counts.shortlisted}</dd></div>
        <div className="panel stat"><dt>Offers waiting</dt><dd id="home-offers">{counts.offers}</dd></div>
        <div className="panel stat"><dt>Drives you can apply to</dt><dd id="home-eligible">{counts.eligibleDrives}</dd></div>
      </dl>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <section className="panel section" style={{ marginTop: 0 }} id="next-interview">
          <h2 className="h2">Next interview</h2>
          {nextInterview ? (
            <>
              <p className="home-big" id="next-interview-date">{fmt(nextInterview.slot)}</p>
              <p id="next-interview-company"><b>{nextInterview.company}</b> <span className="muted">· {nextInterview.role}</span></p>
              <Link to={`/drives/${nextInterview.driveId}`} id="next-interview-link" className="btn-ghost btn-ghost--sm" style={{ marginTop: '1rem' }}>View drive</Link>
            </>
          ) : (
            <p className="muted" id="no-interview">No interviews booked. Apply to a drive to pick an interview date.</p>
          )}
        </section>

        <section className="panel section" style={{ marginTop: 0 }} id="closing-soon">
          <h2 className="h2">Eligible and closing soon</h2>
          {closingSoon.length ? (
            <ul className="closing">
              {closingSoon.map((d) => (
                <li key={d.id} id={`closing-${d.id}`}>
                  <span><b>{d.company}</b> <span className="muted small">· {d.packageLpa} LPA</span></span>
                  <span className="muted small">closes {fmt(d.deadline)}</span>
                  <Link to={`/drives/${d.id}`} id={`closing-link-${d.id}`} className="btn-ghost btn-ghost--sm">Apply</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted" id="no-closing">You have applied to every drive you are eligible for.</p>
          )}
        </section>
      </div>

    </main>
  );
}
