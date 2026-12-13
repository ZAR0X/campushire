import { Link } from 'react-router-dom';
import { getMyLive } from '../api/api';
import useLive from '../hooks/useLive';
import LiveCard from '../components/LiveCard';

// Student: all my drive days, live ones first. Updates on its own.
export default function Live() {
  const { data: days, error } = useLive(getMyLive, [], 3000);

  return (
    <main className="page">
      <h1 className="display" id="my-live-heading">Drive day</h1>
      <p className="lead">On the day of a drive this page shows your queue position, the room to go to, and your result after each round. Keep it open.</p>

      {error && <p className="notice notice--error" id="my-live-error">{error}</p>}
      {!days && !error && <div className="loader" id="my-live-loading">Loading…</div>}
      {days && days.length === 0 && (
        <section className="panel section" id="no-live">
          <h2 className="h2">No drive day for you yet</h2>
          <p className="muted">Once you are shortlisted and the drive day starts, you will see it here.</p>
          <Link to="/applications" className="btn-ghost" style={{ marginTop: 12 }}>My applications</Link>
        </section>
      )}
      <div className="live-stack">
        {days?.map((d) => <LiveCard key={d.driveId} day={d} />)}
      </div>
    </main>
  );
}
