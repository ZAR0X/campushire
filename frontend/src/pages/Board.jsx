import { useParams } from 'react-router-dom';
import { getLiveBoard } from '../api/api';
import useLive, { useTick } from '../hooks/useLive';
import { Brand } from '../components/Layout';

// Hall screen for the TV in the waiting hall. No login; shows tokens and first names only.
export default function Board() {
  const { id } = useParams();
  const { data: day, error } = useLive(() => getLiveBoard(id), [id], 2000);
  useTick(1000);

  if (error) return <main className="board board--empty"><p id="board-error">{error}</p></main>;
  if (!day) return <main className="board board--empty"><p id="board-loading">Connecting…</p></main>;
  if (day.status === 'none' || day.status === 'planned') {
    return (
      <main className="board board--empty">
        <Brand />
        <h1 className="board__title" id="board-heading">{day.company} drive day</h1>
        <p>Starts soon. Please wait in the hall.</p>
      </main>
    );
  }

  const now = new Date();
  return (
    <main className="board" id="board">
      <header className="board__bar">
        <Brand />
        <h1 className="board__title" id="board-heading">{day.company} <span>· drive day</span></h1>
        <span className="board__clock" id="board-clock">{now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>
      </header>

      {day.status === 'ended' ? (
        <section className="board__ended" id="board-ended">
          <p className="board__big">Today's drive day has ended.</p>
          <p>{day.totals.selected} offers made. Thank you, everyone.</p>
        </section>
      ) : (
        <div className="board__rounds" style={{ '--rounds': day.rounds.length }}>
          {day.rounds.map((r) => (
            <section className="board__round" key={r.index} id={`board-round-${r.index}`}>
              <h2>{r.name}</h2>
              <ul className="board__rooms">
                {r.rooms.map((room) => (
                  <li key={room.name} className={room.current ? 'is-busy' : ''}>
                    <span className="board__room">{room.name}</span>
                    {room.current ? (
                      <span className="board__now"><b>{room.current.token}</b> {room.current.name}</span>
                    ) : <span className="board__free">Free</span>}
                  </li>
                ))}
              </ul>
              <p className="board__next-label">Up next</p>
              <p className="board__next" id={`board-next-${r.index}`}>
                {r.waiting.length ? r.waiting.slice(0, 6).map((c) => <b key={c.token}>{c.token}</b>) : <span>Nobody waiting</span>}
              </p>
              <p className="board__count">{r.waiting.length} waiting</p>
            </section>
          ))}
        </div>
      )}

      <footer className="board__foot">
        <p className="board__note" id="board-announcement">{day.announcement || 'Keep your token ready. Watch this screen or your phone for your room.'}</p>
        <p className="board__stats">
          <span><b id="board-active">{day.totals.active}</b> still here</span>
          <span><b id="board-selected">{day.totals.selected}</b> offers made</span>
        </p>
      </footer>
    </main>
  );
}
