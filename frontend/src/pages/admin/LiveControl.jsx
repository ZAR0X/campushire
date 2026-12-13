import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  announce, callNext, endDay, getLiveControl, markResult, planDay, startDay, todayIso, undoLast,
} from '../../api/api';
import useLive, { clock, since, useTick } from '../../hooks/useLive';
import Toast from '../../components/Toast';
import Funnel from '../../components/Funnel';

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const DEFAULT_ROUNDS = [
  { name: 'Aptitude test', minutes: 5, rooms: 'Lab 1, Lab 2' },
  { name: 'Technical interview', minutes: 15, rooms: 'Room 204, Room 205' },
  { name: 'HR interview', minutes: 10, rooms: 'Room 210' },
];

// Officer's control room for one drive day: plan the rounds, then run them live.
export default function LiveControl() {
  const { id } = useParams();
  const { data: day, setData, error, reload } = useLive(() => getLiveControl(id), [id], 3000);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState('');
  const clearToast = useCallback(() => setToast(''), []);

  // Every officer action: run it, show the new state, report errors as a toast.
  const act = async (key, fn, okMessage) => {
    setBusy(key);
    try {
      setData({ ...day, ...(await fn()) });
      reload();
      if (okMessage) setToast(okMessage);
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusy('');
    }
  };

  if (error) return <main className="page"><p className="notice notice--error" id="control-error">{error}</p></main>;
  if (!day) return <main className="page"><div className="loader" id="control-loading">Loading control room…</div></main>;

  return (
    <main className="page">
      <Link to="/admin/live" className="btn-ghost btn-ghost--sm" id="back-to-live">← Drive days</Link>
      {day.status === 'live' && <Running day={day} act={act} busy={busy} />}
      {day.status === 'ended' && <Ended day={day} />}
      {(day.status === 'none' || day.status === 'planned') && <Plan day={day} act={act} busy={busy} />}
      {toast && <Toast message={toast} onDone={clearToast} />}
    </main>
  );
}

function Header({ day, children, pill }) {
  return (
    <div className="page-head" style={{ marginTop: 16 }}>
      <div>
        <span className="eyebrow">Drive day{day.date ? ` · ${day.date}` : ''}</span>
        <h1 className="display" id="control-heading">{day.company} <span className="muted">· {day.role}</span></h1>
        <p className="lead">{pill}</p>
      </div>
      <div className="row">{children}</div>
    </div>
  );
}

// ---------- Before the day: plan rounds and rooms ----------
function Plan({ day, act, busy }) {
  const [date, setDate] = useState(day.plan?.date || todayIso());
  const [rounds, setRounds] = useState(
    day.plan ? day.plan.rounds.map((r) => ({ ...r, rooms: r.rooms.join(', ') })) : DEFAULT_ROUNDS);
  const [errors, setErrors] = useState({});

  const set = (i, key, value) => setRounds(rounds.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const payload = () => ({ date, rounds: rounds.map((r) => ({ ...r, rooms: r.rooms.split(',').map((x) => x.trim()).filter(Boolean) })) });

  const onSave = (e) => {
    e.preventDefault();
    setErrors({});
    act('plan', async () => {
      try { return await planDay(day.driveId, payload()); } catch (err) { setErrors(err.reasons || {}); throw err; }
    }, 'Plan saved.');
  };

  const onStart = () => {
    if (!window.confirm(`Start the ${day.company} drive day now?\n\n${day.shortlisted.length} shortlisted students will get tokens and join the first queue.`)) return;
    act('start', () => startDay(day.driveId), 'Drive day started.');
  };

  return (
    <>
      <Header day={day} pill={day.status === 'planned' ? 'The plan is saved. Start the day when candidates arrive.' : 'Set up the rounds and rooms for the day.'}>
        {day.status === 'planned' && (
          <button type="button" className="btn" id="start-day-btn" onClick={onStart} disabled={busy === 'start'}>
            {busy === 'start' ? 'Starting…' : 'Start drive day'}
          </button>
        )}
      </Header>

      <div className="detail">
        <form className="panel section" id="plan-form" onSubmit={onSave} noValidate>
          <h2 className="h2">Rounds and rooms</h2>
          <div className="field" style={{ maxWidth: 240 }}>
            <label className="label" htmlFor="plan-date">Date</label>
            <input id="plan-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            {errors.date && <span className="error-text" id="plan-date-error">{errors.date}</span>}
          </div>

          <ol className="plan-rounds" id="plan-rounds">
            {rounds.map((r, i) => (
              <li key={i} className="plan-round" id={`plan-round-${i}`}>
                <span className="plan-round__num">{i + 1}</span>
                <div className="field">
                  <label className="label" htmlFor={`round-name-${i}`}>Round</label>
                  <input id={`round-name-${i}`} className="input" value={r.name} onChange={(e) => set(i, 'name', e.target.value)} />
                </div>
                <div className="field">
                  <label className="label" htmlFor={`round-minutes-${i}`}>Minutes each</label>
                  <input id={`round-minutes-${i}`} type="number" min="1" max="120" className="input" value={r.minutes} onChange={(e) => set(i, 'minutes', e.target.value)} />
                </div>
                <div className="field">
                  <label className="label" htmlFor={`round-rooms-${i}`}>Rooms (comma separated)</label>
                  <input id={`round-rooms-${i}`} className="input" value={r.rooms} onChange={(e) => set(i, 'rooms', e.target.value)} />
                </div>
                <button type="button" className="btn-ghost btn-ghost--sm btn-ghost--danger" id={`remove-round-${i}`}
                  onClick={() => setRounds(rounds.filter((_, j) => j !== i))} aria-label={`Remove round ${i + 1}`}>Remove</button>
                {errors[`round-${i}`] && <span className="error-text plan-round__error" id={`round-${i}-error`}>{errors[`round-${i}`]}</span>}
              </li>
            ))}
          </ol>
          {errors.rounds && <p className="error-text" id="plan-rounds-error">{errors.rounds}</p>}

          <div className="spread" style={{ marginTop: 16 }}>
            <button type="button" className="btn-ghost" id="add-round-btn" onClick={() => setRounds([...rounds, { name: '', minutes: 10, rooms: '' }])}>Add round</button>
            <button type="submit" className="btn" id="save-plan-btn" disabled={busy === 'plan'}>{busy === 'plan' ? 'Saving…' : 'Save plan'}</button>
          </div>
        </form>

        <section className="panel section" id="plan-candidates">
          <h2 className="h2">Candidates ({day.shortlisted.length})</h2>
          {day.shortlisted.length === 0 ? (
            <p className="muted" id="no-candidates">No shortlisted students yet. Shortlist them on the Applications page first.</p>
          ) : (
            <ul className="mini-list">
              {day.shortlisted.map((s) => (
                <li key={s.studentId}><b>{s.name}</b><span className="muted small">{s.roll} · {s.branch}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

// ---------- During the day ----------
function Running({ day, act, busy }) {
  useTick(1000);
  const [note, setNote] = useState(day.announcement || '');
  useEffect(() => { setNote(day.announcement || ''); }, [day.announcement]);

  const onEnd = () => {
    const waiting = day.rounds.reduce((n, r) => n + r.waiting.length, 0);
    if (!window.confirm(`End the drive day?${waiting ? `\n\n${waiting} candidates are still waiting and will be marked "not reached".` : ''}`)) return;
    act('end', () => endDay(day.driveId), 'Drive day ended.');
  };

  return (
    <>
      <Header day={day} pill={<><span className="live-pill badge" id="live-status">Live</span> Running since {new Date(day.startedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</>}>
        <button type="button" className="btn-ghost" id="hall-screen-btn" onClick={() => window.open(`/board/${day.driveId}`, '_blank')}>Hall screen ↗</button>
        <button type="button" className="btn-ghost" id="undo-btn" disabled={!day.canUndo || busy === 'undo'} onClick={() => act('undo', () => undoLast(day.driveId), 'Undone.')}>Undo</button>
        <button type="button" className="btn-ghost btn-ghost--danger" id="end-day-btn" onClick={onEnd} disabled={busy === 'end'}>End day</button>
      </Header>

      <dl className="stats">
        <div className="panel stat"><dt>Still in the building</dt><dd id="kpi-active">{day.totals.active}<small> / {day.totals.candidates}</small></dd></div>
        <div className="panel stat"><dt>In rooms now</dt><dd id="kpi-in-room">{day.totals.inRoom}</dd></div>
        <div className="panel stat"><dt>Offers made</dt><dd id="kpi-selected">{day.totals.selected}</dd></div>
        <div className="panel stat"><dt>Results per hour</dt><dd id="kpi-rate">{day.totals.interviewsPerHour}</dd></div>
      </dl>

      <form className="panel announce" id="announce-form" onSubmit={(e) => { e.preventDefault(); act('announce', () => announce(day.driveId, note), note.trim() ? 'Announcement sent to the hall screen and students.' : 'Announcement cleared.'); }}>
        <label className="label" htmlFor="announce-input">Announcement</label>
        <input id="announce-input" className="input" maxLength={140} placeholder="e.g. Technical round moves to the 3rd floor" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="submit" className="btn-ghost" id="announce-btn" disabled={busy === 'announce'}>Send</button>
      </form>

      <div className="rounds" style={{ '--rounds': day.rounds.length }}>
        {day.rounds.map((r) => <Round key={r.index} r={r} day={day} act={act} busy={busy} />)}
      </div>

      <div className="grid-2" style={{ marginTop: 16, alignItems: 'start' }}>
        <section className="panel section" style={{ marginTop: 0 }} id="selected-list">
          <h2 className="h2">Offers made ({day.selected.length})</h2>
          {day.selected.length ? (
            <ul className="mini-list">{day.selected.map((s) => <li key={s.studentId}><b>{s.name}</b><span className="muted small">{s.token} · {s.roll}</span></li>)}</ul>
          ) : <p className="muted">Candidates who clear the last round appear here.</p>}
        </section>
        <section className="panel section" style={{ marginTop: 0 }} id="activity-log">
          <h2 className="h2">Activity</h2>
          <ul className="log">{day.log.map((l, i) => <li key={i}><span className="muted small">{since(l.at)} ago</span>{l.text}</li>)}</ul>
        </section>
      </div>
    </>
  );
}

function Round({ r, day, act, busy }) {
  const shown = r.waiting.slice(0, 8);
  return (
    <section className="panel round" id={`round-${r.index}`}>
      <header className="round__head">
        <h2 className="h2">{r.name}</h2>
        <p className="muted small">{r.minutes} min each · entered {r.entered} · cleared {r.cleared} · out {r.out}</p>
      </header>

      <ul className="rooms">
        {r.rooms.map((room) => {
          const key = `${r.index}-${slug(room.name)}`;
          const c = room.current;
          return (
            <li key={room.name} className={`room${c ? ' room--busy' : ''}`} id={`room-${key}`}>
              <div className="room__top">
                <b>{room.name}</b>
                {c ? <span className="room__timer" id={`timer-${key}`}>{clock(c.calledAt)}</span> : <span className="muted small">Free</span>}
              </div>
              {c ? (
                <>
                  <p className="room__who"><span className="token">{c.token}</span> {c.name}</p>
                  <div className="room__actions">
                    <button type="button" className="btn-ghost btn-ghost--sm btn-ghost--ok" id={`clear-${c.studentId}`} disabled={!!busy}
                      onClick={() => act(`r-${c.studentId}`, () => markResult(day.driveId, c.studentId, 'cleared'), `${c.token} cleared ${r.name}.`)}>Cleared</button>
                    <button type="button" className="btn-ghost btn-ghost--sm btn-ghost--danger" id={`out-${c.studentId}`} disabled={!!busy}
                      onClick={() => act(`r-${c.studentId}`, () => markResult(day.driveId, c.studentId, 'out'), `${c.token} marked out.`)}>Out</button>
                  </div>
                </>
              ) : (
                <button type="button" className="btn btn--block room__call" id={`call-next-${key}`} disabled={!r.waiting.length || !!busy}
                  onClick={() => act(`c-${key}`, () => callNext(day.driveId, r.index, room.name), `${r.waiting[0]?.token} called to ${room.name}.`)}>
                  {r.waiting.length ? `Call ${r.waiting[0].token}` : 'Queue empty'}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <h3 className="round__sub">Waiting ({r.waiting.length})</h3>
      <ol className="queue" id={`queue-${r.index}`}>
        {shown.map((c) => (
          <li key={c.studentId} id={`queue-${r.index}-${c.token}`}>
            <span className="token">{c.token}</span>
            <span className="queue__name">{c.name}</span>
            <span className="muted small">{since(c.enteredAt)}</span>
          </li>
        ))}
        {r.waiting.length === 0 && <li className="muted small">Nobody waiting.</li>}
      </ol>
      {r.waiting.length > shown.length && <p className="muted small" style={{ marginTop: 6 }}>and {r.waiting.length - shown.length} more</p>}
    </section>
  );
}

// ---------- After the day ----------
function Ended({ day }) {
  return (
    <>
      <Header day={day} pill={<><span className="badge" id="live-status">Ended</span> {day.totals.selected} {day.totals.selected === 1 ? "offer" : "offers"} from {day.totals.candidates} candidates</>}>
        <Link to="/admin/applications" className="btn-ghost" id="see-applications">See applications</Link>
      </Header>
      <div className="grid-2" style={{ marginTop: 20, alignItems: 'start' }}>
        <section className="panel section" style={{ marginTop: 0 }} id="day-funnel">
          <h2 className="h2">How candidates moved through the rounds</h2>
          <Funnel day={day} />
        </section>
        <section className="panel section" style={{ marginTop: 0 }} id="selected-list">
          <h2 className="h2">Offers made ({day.selected.length})</h2>
          <ul className="mini-list">{day.selected.map((s) => <li key={s.studentId}><b>{s.name}</b><span className="muted small">{s.token} · {s.roll}</span></li>)}</ul>
          {day.totals.notReached > 0 && <p className="muted small" style={{ marginTop: 12 }}>{day.totals.notReached} candidates were not reached before the day ended.</p>}
        </section>
      </div>
    </>
  );
}
