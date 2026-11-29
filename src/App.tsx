import { useEffect, useState } from 'react';
import { Review } from './Review';
import { Writing } from './Writing';
import { Lookup } from './Lookup';
import { BrandMark, IconPen, IconSearch, IconToday } from './icons';

type Route = 'today' | 'write' | 'lookup';

const NAV: { id: Route; label: string; hash: string; icon: () => JSX.Element }[] = [
  { id: 'today', label: 'Hôm nay', hash: '#hom-nay', icon: IconToday },
  { id: 'write', label: 'Luyện viết', hash: '#viet', icon: IconPen },
  { id: 'lookup', label: 'Tra từ', hash: '#tra', icon: IconSearch },
];

function fromHash(): Route {
  const h = window.location.hash;
  return h.startsWith('#viet') ? 'write' : h.startsWith('#tra') ? 'lookup' : 'today';
}

export function App() {
  const [route, setRoute] = useState<Route>(fromHash);
  const [writeChar, setWriteChar] = useState('家');

  useEffect(() => {
    const on = () => setRoute(fromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = (r: Route) => {
    setRoute(r);
    window.location.hash = NAV.find((n) => n.id === r)!.hash;
  };
  const writeFrom = (c: string) => {
    setWriteChar(c);
    go('write');
  };

  return (
    <div className="app">
      <a className="skip" href="#main">
        Bỏ qua điều hướng
      </a>
      <nav className="rail" aria-label="Điều hướng chính">
        <div className="brand">
          <BrandMark />
          <span>Học chữ Hán</span>
        </div>
        <ul>
          {NAV.map((n) => (
            <li key={n.id}>
              <button type="button" aria-current={route === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
                <n.icon />
                <span>{n.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="rail-note">Bản demo. Dữ liệu mẫu, chưa rà soát.</p>
      </nav>
      <main id="main" className="main">
        {route === 'today' && <Review onWrite={writeFrom} />}
        {route === 'write' && <Writing initial={writeChar} />}
        {route === 'lookup' && <Lookup onWrite={writeFrom} />}
      </main>
    </div>
  );
}
