// How many candidates entered each round and how many cleared it.
export default function Funnel({ day }) {
  const max = Math.max(1, ...day.rounds.map((r) => r.entered));
  return (
    <ul className="funnel" id="funnel">
      {day.rounds.map((r) => (
        <li key={r.index} id={`funnel-${r.index}`}>
          <div className="funnel__label">
            <span>{r.name}</span>
            <span className="muted small">{r.cleared} of {r.entered} cleared</span>
          </div>
          <div className="funnel__track">
            <span className="funnel__entered" style={{ width: `${(r.entered / max) * 100}%` }} />
            <span className="funnel__cleared" style={{ width: `${(r.cleared / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
