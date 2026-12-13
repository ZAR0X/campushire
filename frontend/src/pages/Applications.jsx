import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { acceptOffer, declineOffer, DREAM_FACTOR, getMyApplications, getProfile, savePreferences, withdraw } from '../api/api';
import Toast from '../components/Toast';

const ACTIVE = ['Applied', 'Under review', 'Shortlisted', 'Selected'];
const badgeClass = (status) => `badge badge--${status.replace(' ', '-')}`;

// Drag to rank. Built on mouse events (mousedown / mousemove / mouseup), so
// Selenium's Actions.dragAndDrop() and clickAndHold().moveToElement().release() both work.
// Keyboard: focus an item and press Arrow Up / Arrow Down to move it.
function RankList({ items, onChange }) {
  const listRef = useRef(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  useEffect(() => {
    if (dragIndex === null) return;
    const indexAt = (y) => {
      const nodes = [...listRef.current.querySelectorAll('[data-rank-item]')];
      const i = nodes.findIndex((n) => {
        const r = n.getBoundingClientRect();
        return y >= r.top && y <= r.bottom;
      });
      if (i !== -1) return i;
      const first = nodes[0].getBoundingClientRect();
      return y < first.top ? 0 : nodes.length - 1;
    };
    const onMove = (e) => setOverIndex(indexAt(e.clientY));
    const onUp = (e) => {
      const to = indexAt(e.clientY);
      if (to !== dragIndex) {
        const next = [...items];
        const [moved] = next.splice(dragIndex, 1);
        next.splice(to, 0, moved);
        onChange(next);
      }
      setDragIndex(null);
      setOverIndex(null);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragIndex, items, onChange]);

  const onKeyDown = (e, i) => {
    const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
    if (to === null || to < 0 || to >= items.length) return;
    e.preventDefault();
    const next = [...items];
    [next[i], next[to]] = [next[to], next[i]];
    onChange(next);
    requestAnimationFrame(() => listRef.current.querySelectorAll('[data-rank-item]')[to]?.focus());
  };

  return (
    <ol className="rank" id="preference-list" ref={listRef}>
      {items.map((a, i) => (
        <li key={a.driveId} id={`pref-${a.driveId}`} data-rank-item data-company={a.company} tabIndex={0}
          className={`rank__item${dragIndex === i ? ' is-dragging' : ''}${overIndex === i && dragIndex !== i ? ' is-over' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.currentTarget.focus(); setDragIndex(i); setOverIndex(i); }}
          onKeyDown={(e) => onKeyDown(e, i)}>
          <span className="rank__num">{i + 1}</span>
          <span><b>{a.company}</b> <span className="muted small">· {a.role} · {a.packageLpa} LPA</span></span>
          <span className="rank__grip" aria-hidden="true">⋮⋮</span>
        </li>
      ))}
    </ol>
  );
}

export default function Applications() {
  const [apps, setApps] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [saving, setSaving] = useState(false);
  const clearToast = useCallback(() => setToast(''), []);

  const buildRanking = (list, preferences) => {
    const active = list.filter((a) => ACTIVE.includes(a.status));
    const byId = new Map(active.map((a) => [a.driveId, a]));
    const ordered = preferences.filter((id) => byId.has(id)).map((id) => byId.get(id));
    return [...ordered, ...active.filter((a) => !preferences.includes(a.driveId))];
  };

  useEffect(() => {
    Promise.all([getMyApplications(), getProfile()])
      .then(([list, profile]) => { setApps(list); setRanking(buildRanking(list, profile.preferences)); })
      .catch((e) => setError(e.message));
  }, []);

  // Poll for status changes (Applied -> Under review happens on its own after a few seconds).
  useEffect(() => {
    const t = setInterval(() => {
      getMyApplications({ quiet: true }).then(setApps).catch(() => {});
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const onWithdraw = async (a) => {
    if (!window.confirm(`Withdraw your application to ${a.company}?`)) return;
    const reason = window.prompt('Why are you withdrawing? (optional)', '');
    if (reason === null) return; // Cancel on the prompt keeps the application
    setBusyId(a.id);
    try {
      await withdraw(a.id, reason);
      const list = await getMyApplications({ quiet: true });
      setApps(list);
      setRanking((r) => r.filter((x) => x.driveId !== a.driveId));
      setToast(`Application to ${a.company} withdrawn.`);
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const refresh = async () => {
    const [list, profile] = await Promise.all([getMyApplications({ quiet: true }), getProfile()]);
    setApps(list);
    setRanking(buildRanking(list, profile.preferences));
  };

  const onAccept = async (a) => {
    const floor = +(a.packageLpa * DREAM_FACTOR).toFixed(2);
    if (!window.confirm(`Accept the ${a.company} offer of ${a.packageLpa} LPA?\n\nOther offers will be declined, and pending applications paying less than ${floor} LPA will be withdrawn.`)) return;
    setBusyId(a.id);
    try {
      const result = await acceptOffer(a.id);
      await refresh();
      window.alert(`Offer accepted: ${result.company}, ${result.packageLpa} LPA.` + (result.affected.length ? `\n\nAlso changed: ${result.affected.join('; ')}.` : ''));
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const onDecline = async (a) => {
    if (!window.confirm(`Decline the ${a.company} offer? This cannot be undone.`)) return;
    setBusyId(a.id);
    try {
      await declineOffer(a.id);
      await refresh();
      setToast(`${a.company} offer declined.`);
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const onSaveRanking = async () => {
    setSaving(true);
    try {
      await savePreferences(ranking.map((a) => a.driveId));
      window.alert('Your preference order has been saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page">
      <span className="eyebrow">Track</span>
      <h1 className="display" id="applications-heading">My <em>applications</em></h1>
      <p className="lead">Statuses update on their own. New applications move to "Under review" within a few seconds. When you get an offer, accept or decline it here.</p>

      {error && <p className="notice notice--error" id="applications-error">{error}</p>}

      <section className="panel" style={{ marginTop: '2rem' }}>
        {!apps && !error && <div className="loader" id="applications-loading" style={{ paddingLeft: '1.5rem' }}>Loading applications…</div>}
        {apps && (
          <div className="table-wrap">
            <table className="table" id="applications-table">
              <thead>
                <tr><th>Company</th><th>Role</th><th>Package</th><th>Interview</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a.id} id={`app-row-${a.id}`} data-company={a.company}>
                    <td className="company"><Link to={`/drives/${a.driveId}`} id={`app-link-${a.id}`}>{a.company}</Link></td>
                    <td>{a.role}</td>
                    <td>{a.packageLpa} LPA</td>
                    <td>{a.slot}</td>
                    <td><span className={badgeClass(a.status)} id={`app-status-${a.id}`}>{a.status === 'Selected' ? 'Offer received' : a.status}</span></td>
                    <td>
                      {a.status === 'Selected' && (
                        <div className="offer-actions">
                          <button type="button" id={`accept-offer-btn-${a.id}`} className="btn-ghost btn-ghost--sm btn-ghost--ok" disabled={busyId === a.id} onClick={() => onAccept(a)}>Accept</button>
                          <button type="button" id={`decline-offer-btn-${a.id}`} className="btn-ghost btn-ghost--sm btn-ghost--danger" disabled={busyId === a.id} onClick={() => onDecline(a)}>Decline</button>
                        </div>
                      )}
                      {['Applied', 'Under review', 'Shortlisted'].includes(a.status) && (
                        <button type="button" id={`withdraw-btn-${a.id}`} className="btn-ghost btn-ghost--sm btn-ghost--danger"
                          disabled={busyId === a.id} onClick={() => onWithdraw(a)}>
                          {busyId === a.id ? 'Withdrawing…' : 'Withdraw'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {apps.length === 0 && (
                  <tr><td colSpan={6} className="muted" id="no-applications">No applications yet. <Link to="/drives">Browse drives</Link>.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel section" id="preferences-section">
        <div className="spread">
          <div>
            <h2 className="h2" style={{ marginBottom: '0.25rem' }}>Rank your preferences</h2>
            <p className="muted small">Drag companies into your order of preference. If you get more than one offer, the officer uses this order.</p>
          </div>
          <button type="button" id="save-preferences-btn" className="btn" disabled={saving || ranking.length < 2} onClick={onSaveRanking}>
            {saving ? 'Saving…' : 'Save order'}
          </button>
        </div>
        <div style={{ marginTop: '1.25rem' }}>
          {ranking.length > 0
            ? <RankList items={ranking} onChange={setRanking} />
            : <p className="muted" id="no-preferences">Apply to at least two drives to rank them.</p>}
        </div>
      </section>

      <Toast message={toast} onDone={clearToast} />
    </main>
  );
}
