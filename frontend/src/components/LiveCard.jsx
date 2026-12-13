import { useEffect } from 'react';

// A student's live status on a drive day: where to go, how long to wait, what happened.
export default function LiveCard({ day }) {
  const me = day.me;
  const called = me.state === 'in-room';

  // Make a call impossible to miss when the tab is in the background.
  useEffect(() => {
    if (!called) return undefined;
    const original = document.title;
    let on = false;
    const t = setInterval(() => { on = !on; document.title = on ? `▶ Go to ${me.room}` : original; }, 1000);
    return () => { clearInterval(t); document.title = original; };
  }, [called, me.room]);

  let headline;
  let detail;
  if (day.status === 'ended' && me.state !== 'selected' && me.state !== 'out') {
    headline = 'The drive day has ended';
    detail = 'The placement office will contact you about next steps.';
  } else if (called) {
    headline = <>Go to <span id="live-room">{me.room}</span> now</>;
    detail = `${me.roundName} · show token ${me.token} at the door`;
  } else if (me.state === 'waiting') {
    headline = me.position === 1 ? <>You're <span id="live-position">next</span></> : <>You're <span id="live-position">#{me.position}</span> in the queue</>;
    detail = `${me.roundName} · about ${me.etaMinutes} min · ${me.roomsRunning} room${me.roomsRunning > 1 ? 's' : ''} running`;
  } else if (me.state === 'selected') {
    headline = 'You cleared every round';
    detail = 'An offer is on its way. Check My applications to accept it.';
  } else if (me.state === 'out') {
    const last = me.history[me.history.length - 1];
    headline = `Not selected in ${last?.roundName || 'this round'}`;
    detail = 'Thank you for taking part. Your other applications are not affected.';
  } else {
    headline = 'Not reached today';
    detail = 'The placement office will contact you.';
  }

  return (
    <section className={`livecard livecard--${called ? 'called' : me.state}`} id={`live-card-${day.driveId}`} aria-live="polite">
      <div className="livecard__top">
        <span>
          {day.status === 'live' ? <span className="live-pill badge">Live</span> : <span className="badge">Ended</span>}
          <b className="livecard__company">{day.company}</b> <span className="livecard__muted">· {day.role}</span>
        </span>
        <span className="livecard__token" id="live-token">{me.token}</span>
      </div>

      <p className="livecard__headline" id="live-headline">{headline}</p>
      <p className="livecard__detail" id="live-detail">{detail}</p>

      <ol className="steps" id="live-steps">
        {day.rounds.map((r) => {
          const h = me.history.find((x) => x.round === r.index);
          const state = h ? h.result : r.index === me.roundIndex && ['waiting', 'in-room'].includes(me.state) ? 'now' : 'todo';
          return (
            <li key={r.index} className={`step step--${state}`} id={`live-step-${r.index}`}>
              <span className="step__dot" aria-hidden="true">{state === 'cleared' ? '✓' : state === 'out' ? '✕' : ''}</span>
              <span>{r.name}</span>
            </li>
          );
        })}
      </ol>

      {day.announcement && day.status === 'live' && (
        <p className="livecard__note" id="live-announcement"><b>Announcement:</b> {day.announcement}</p>
      )}
    </section>
  );
}
