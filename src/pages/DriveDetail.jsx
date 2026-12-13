import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apply, getDrive } from '../api/api';

// The job description is a real <iframe>. Tests must switch into it to tick
// "I have read the job description"; the frame tells this page via postMessage.
function jdDocument(drive) {
  const li = (items) => items.map((x) => `<li>${x}</li>`).join('');
  return `<!doctype html><html><head><style>
    body{font-family:"General Sans",Helvetica,Arial,sans-serif;color:#161614;margin:0;padding:20px 22px;line-height:1.5;background:#fff}
    h1{font-family:"Instrument Serif",serif;font-weight:400;font-size:28px;margin:0 0 4px}
    h2{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#57534b;margin:18px 0 6px}
    ul{margin:0;padding-left:18px} .tag{display:inline-block;padding:2px 10px;border-radius:99px;background:rgba(255,89,0,.12);margin:0 6px 6px 0;font-size:14px}
    label{display:flex;gap:8px;align-items:center;margin-top:18px;padding:12px;border-radius:12px;background:#f8f6f1;font-weight:600;cursor:pointer}
    input{accent-color:#ff5900;width:16px;height:16px}
  </style></head><body>
    <h1 id="jd-title">${drive.role}</h1>
    <div id="jd-company">${drive.company} · ${drive.location}</div>
    <h2>Responsibilities</h2><ul id="jd-responsibilities">${li(drive.jd.responsibilities)}</ul>
    <h2>Skills</h2><div id="jd-skills">${drive.jd.skills.map((s) => `<span class="tag">${s}</span>`).join('')}</div>
    <label for="jd-read"><input type="checkbox" id="jd-read"> I have read the job description</label>
    <script>
      document.getElementById('jd-read').addEventListener('change', function (e) {
        parent.postMessage({ type: 'jd-read', value: e.target.checked }, '*');
      });
    </script>
  </body></html>`;
}

export default function DriveDetail() {
  const { id } = useParams();
  const frameRef = useRef(null);
  const [drive, setDrive] = useState(null);
  const [error, setError] = useState('');
  const [jdRead, setJdRead] = useState(false);
  const [slot, setSlot] = useState('');
  const [resume, setResume] = useState('profile');
  const [resumeFile, setResumeFile] = useState('');
  const [applyError, setApplyError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => getDrive(id).then(setDrive).catch((e) => setError(e.message));

  useEffect(() => { setDrive(null); setJdRead(false); load(); }, [id]);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === frameRef.current?.contentWindow && e.data?.type === 'jd-read') setJdRead(!!e.data.value);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const onApply = async (e) => {
    e.preventDefault();
    setApplyError(null);
    setSubmitting(true);
    try {
      await apply(id, { slot, jdRead, resume: resume === 'upload' ? resumeFile : 'profile resume' });
      window.alert(`Application submitted to ${drive.company}.`);
      await load();
    } catch (err) {
      setApplyError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const openCompany = () => window.open(`/company/${id}`, '_blank');

  if (error) return <main className="page"><p className="notice notice--error" id="drive-error">{error}</p></main>;
  if (!drive) return <main className="page"><div className="loader" id="drive-loading">Loading drive…</div></main>;

  const eligible = drive.reasons.length === 0;
  const canApply = eligible && !drive.application && jdRead && !submitting;

  return (
    <main className="page">
      <Link to="/drives" id="back-to-drives" className="btn-ghost btn-ghost--sm">← All drives</Link>
      <div className="spread" style={{ marginTop: '1.5rem', alignItems: 'end' }}>
        <div>
          <span className="eyebrow" id="drive-type">{drive.type}</span>
          <h1 className="display" id="drive-title">{drive.company}</h1>
          <p className="lead" id="drive-role">{drive.role}</p>
        </div>
        <button type="button" id="company-profile-btn" className="btn-ghost" onClick={openCompany}>
          Company profile ↗
        </button>
      </div>

      <dl className="facts">
        <div className="fact"><dt>Package</dt><dd id="fact-package">{drive.packageLpa} LPA</dd></div>
        <div className="fact"><dt>Min CGPA</dt><dd id="fact-cgpa">{drive.minCgpa.toFixed(1)}</dd></div>
        <div className="fact"><dt>Location</dt><dd id="fact-location">{drive.location}</dd></div>
        <div className="fact"><dt>Deadline</dt><dd id="fact-deadline">{drive.deadline}</dd></div>
      </dl>

      <div className="detail">
        <section className="panel section" style={{ marginTop: 0 }}>
          <h2 className="h2">Job description</h2>
          <iframe ref={frameRef} id="jd-frame" name="jd-frame" title="Job description" className="jd-frame" srcDoc={jdDocument(drive)} />
          <p className="help" style={{ marginTop: '0.5rem' }}>Tick the box inside the job description to unlock Apply.</p>
        </section>

        <aside className="panel section" style={{ marginTop: 0 }} id="apply-panel">
          <h2 className="h2">Apply</h2>

          {eligible
            ? <p className="notice notice--ok" id="eligibility-status">You are eligible for this drive.</p>
            : (
              <div className="notice notice--error" id="eligibility-status">
                You are not eligible for this drive.
                <ul id="eligibility-reasons">{drive.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            )}

          <details className="explain" id="eligibility-details" style={{ marginTop: '1rem' }}>
            <summary id="eligibility-details-toggle">Eligibility details</summary>
            <ul>
              {drive.checks.map((c) => (
                <li key={c.rule} className={`rule ${c.passed ? 'rule--pass' : 'rule--fail'}`} data-rule={c.rule} data-passed={c.passed}>
                  <span><b>{c.rule}</b>{c.reason ? ` — ${c.reason}` : ''}</span>
                </li>
              ))}
            </ul>
          </details>

          {drive.application?.status === 'Withdrawn' ? (
            <p className="notice" id="already-applied" style={{ marginTop: '1.25rem' }}>
              You withdrew from this drive, so you cannot apply again.{' '}
              <span className="badge badge--Withdrawn" id="application-status">Withdrawn</span>
            </p>
          ) : drive.application ? (
            <div style={{ marginTop: '1.25rem' }}>
              <p className="notice" id="already-applied">
                Applied on {new Date(drive.application.appliedAt).toLocaleDateString()} · interview {drive.application.slot} ·{' '}
                <span className={`badge badge--${drive.application.status.replace(' ', '-')}`} id="application-status">{drive.application.status === 'Selected' ? 'Offer received' : drive.application.status}</span>
              </p>
              <Link to="/applications" id="go-to-applications" className="btn btn--block" style={{ marginTop: '1rem' }}>Track application</Link>
            </div>
          ) : (
            <form onSubmit={onApply} id="apply-form" noValidate style={{ display: 'grid', gap: '1rem', marginTop: '1.25rem' }}>
              <div className="field">
                <label className="label" htmlFor="interview-date">Interview date</label>
                <select id="interview-date" className="select" value={slot} onChange={(e) => setSlot(e.target.value)} disabled={!eligible}>
                  <option value="">Choose a date</option>
                  {drive.slots.map((d) => <option key={d} value={d}>{new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</option>)}
                </select>
                <span className="help">Dates are set by the placement officer. You cannot pick a date when you already have another interview.</span>
              </div>
              <div className="field">
                <label className="label" htmlFor="resume-choice">Resume</label>
                <select id="resume-choice" className="select" value={resume} onChange={(e) => setResume(e.target.value)} disabled={!eligible}>
                  <option value="profile">Use resume from my profile</option>
                  <option value="upload">Upload a new resume</option>
                </select>
              </div>
              {resume === 'upload' && (
                <div className="field">
                  <label className="label" htmlFor="apply-resume">Resume file</label>
                  <input id="apply-resume" type="file" accept=".pdf" className="input" onChange={(e) => setResumeFile(e.target.files[0]?.name || '')} />
                </div>
              )}
              {applyError && (
                <div className="notice notice--error" id="apply-error" role="alert">
                  {applyError.message}
                  {applyError.reasons?.length > 0 && <ul>{applyError.reasons.map((r) => <li key={r}>{r}</li>)}</ul>}
                </div>
              )}
              <button type="submit" id="apply-btn" className="btn btn--block" disabled={!canApply}>
                {submitting ? 'Submitting…' : 'Apply now'}
              </button>
              {eligible && !jdRead && <span className="help" id="apply-hint">Read the job description first.</span>}
            </form>
          )}
        </aside>
      </div>
    </main>
  );
}
