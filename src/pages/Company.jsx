import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCompany } from '../api/api';
import { Brand } from '../components/Layout';

// Opens in a new browser tab from the drive page (window handles practice).
export default function Company() {
  const { id } = useParams();
  const [drive, setDrive] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Company profile | CampusHire';
    getCompany(id).then((d) => {
      setDrive(d);
      document.title = `${d.company} | Company profile`;
    }).catch((e) => setError(e.message));
  }, [id]);

  return (
    <main className="page">
      <Brand />
      {error && <p className="notice notice--error" id="company-error" style={{ marginTop: '2rem' }}>{error}</p>}
      {!drive && !error && <div className="loader">Loading company…</div>}
      {drive && (
        <>
          <span className="eyebrow" style={{ marginTop: '2.5rem' }}>Company profile</span>
          <h1 className="display" id="company-name">{drive.company}</h1>
          <p className="lead" id="company-about">{drive.about}</p>
          <dl className="facts">
            <div className="fact"><dt>Hiring for</dt><dd id="company-role" style={{ fontSize: '1.25rem' }}>{drive.role}</dd></div>
            <div className="fact"><dt>Location</dt><dd id="company-location">{drive.location}</dd></div>
            <div className="fact"><dt>Package</dt><dd id="company-package">{drive.packageLpa} LPA</dd></div>
            <div className="fact"><dt>Branches</dt><dd id="company-branches" style={{ fontSize: '1.25rem' }}>{drive.branches.join(', ')}</dd></div>
          </dl>
          <button type="button" id="close-tab-btn" className="btn-ghost" style={{ marginTop: '2rem' }} onClick={() => window.close()}>
            Close this tab
          </button>
        </>
      )}
    </main>
  );
}
