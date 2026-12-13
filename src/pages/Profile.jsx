import { useEffect, useState } from 'react';
import { getProfile, DREAM_FACTOR } from '../api/api';

// The student's own record. CGPA and backlogs come from the college;
// only the placement officer can correct them.
export default function Profile() {
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { getProfile().then(setP).catch((e) => setError(e.message)); }, []);

  if (error) return <main className="page"><p className="notice notice--error">{error}</p></main>;
  if (!p) return <main className="page"><div className="loader" id="profile-loading">Loading profile…</div></main>;

  return (
    <main className="page">
      <span className="eyebrow">{p.roll} · {p.branch}</span>
      <h1 className="display" id="profile-name">{p.name}</h1>
      <p className="lead" id="profile-email">{p.email}</p>

      <dl className="facts">
        <div className="fact"><dt>CGPA</dt><dd id="profile-cgpa">{p.cgpa.toFixed(2)}</dd></div>
        <div className="fact"><dt>Backlogs</dt><dd id="profile-backlogs">{p.backlogs}</dd></div>
        <div className="fact"><dt>Branch</dt><dd id="profile-branch">{p.branch}</dd></div>
        <div className="fact"><dt>Current offer</dt><dd id="profile-offer">{p.currentOfferLpa != null ? `${p.currentOfferLpa} LPA` : 'None'}</dd></div>
      </dl>

      <div className="grid-2" style={{ marginTop: '1.25rem', alignItems: 'start' }}>
        <section className="panel section" style={{ marginTop: 0 }}>
          <h2 className="h2">Details</h2>
          <table className="table" id="profile-table">
            <tbody>
              <tr><td className="muted">Gender</td><td id="profile-gender">{p.gender}</td></tr>
              <tr><td className="muted">Preferred roles</td><td id="profile-roles">{p.roles.join(', ') || 'None'}</td></tr>
              <tr><td className="muted">Resume</td><td id="profile-resume">{p.resume || 'Uploaded at registration'}</td></tr>
            </tbody>
          </table>
          <p className="notice" style={{ marginTop: '1rem' }} id="profile-note">
            CGPA and backlogs come from college records. If they are wrong, ask the placement officer to correct them.
          </p>
        </section>

        <section className="panel section" style={{ marginTop: 0 }}>
          <h2 className="h2">Your placement rules</h2>
          <ul className="explain-list" id="profile-rules">
            <li>You can apply only if your CGPA meets the drive's minimum.</li>
            <li>You need 0 active backlogs to apply.</li>
            <li>Your branch must be on the drive's list.</li>
            <li id="profile-dream-rule">
              {p.currentOfferLpa != null
                ? `You hold a ${p.currentOfferLpa} LPA offer, so you can apply only to drives of ${+(p.currentOfferLpa * DREAM_FACTOR).toFixed(2)} LPA or more.`
                : `Once you get an offer, you can apply only to drives paying at least ${DREAM_FACTOR}× that offer.`}
            </li>
            <li>You cannot book two interviews on the same day.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
