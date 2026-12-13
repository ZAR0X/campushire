import { useEffect, useState } from 'react';

// Shows a short message. Its id changes every time (toast-<number>),
// so tests must locate it with a partial match: [id^='toast-'].
export default function Toast({ message, onDone }) {
  const [id] = useState(() => 'toast-' + Math.floor(Math.random() * 1e6));
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return <div id={id} className="toast panel" role="status">{message}</div>;
}
