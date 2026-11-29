import { useMemo, useRef, useState } from 'react';
import { ENTRY_BY_ID, STROKE_CHARS, canSpeak, search, speak, type Entry } from './data';
import { CharPlate, Glyph, PartPlate, Plate } from './glyph';
import { IconSearch, IconSpeaker } from './icons';

export function Lookup({ onWrite }: { onWrite: (char: string) => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('家');
  const results = useMemo(() => search(q), [q]);
  const shown = results.find((e) => e.id === sel) ?? results[0];
  const asideRef = useRef<HTMLElement>(null);

  return (
    <>
      <header className="topbar">
        <h1>Tra từ</h1>
      </header>
      <div className="lookup-bar">
        <label className="search">
          <IconSearch />
          <span className="sr-only">Tra từ</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Gõ chữ Hán, pinyin hoặc tiếng Việt"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <button type="button" className="btn ghost" disabled title="Chưa có trong bản demo">
          Vẽ chữ (chưa có trong demo)
        </button>
      </div>

      <div className="split lookup">
        <section aria-label="Kết quả">
          {results.length === 0 ? (
            <p className="empty">
              Không có kết quả cho “{q}”. Bản demo chỉ có vài mục mẫu; thử “nhà”, “hao” hoặc 休.
            </p>
          ) : (
            <ul className="results">
              {results.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-pressed={shown?.id === e.id}
                    onClick={() => {
                      setSel(e.id);
                      if (window.innerWidth <= 1100) asideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    <span className="row-plates">
                      {[...e.hanzi].map((c, i) => (
                        <CharPlate key={`${c}-${i}`} ch={c} />
                      ))}
                    </span>
                    <span className="py">{e.pinyin}</span>
                    <span className="vi">{e.vi}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="aside" aria-label="Chi tiết" ref={asideRef}>
          {shown ? <Detail entry={shown} onWrite={onWrite} onPick={setSel} /> : <p className="empty">Chọn một mục để xem chi tiết.</p>}
        </aside>
      </div>
    </>
  );
}

function Detail({ entry, onWrite, onPick }: { entry: Entry; onWrite: (c: string) => void; onPick: (id: string) => void }) {
  const chars = [...entry.hanzi];
  const single = chars.length === 1;
  return (
    <>
      <h2>
        <span lang="zh-Hans" className="zh">
          {entry.hanzi}
        </span>{' '}
        <span className="h-sub">{entry.pinyin}</span>
      </h2>
      <p className="meaning">{entry.vi}</p>

      <div className={single ? 'plates one' : 'plates'}>
        {chars.map((c, i) => (
          <Plate key={`${c}-${i}`} size={single ? 'min(100%, 220px)' : undefined} small={!single}>
            {STROKE_CHARS.has(c) ? <Glyph char={c} /> : <span className="glyph-text" lang="zh-Hans">{c}</span>}
          </Plate>
        ))}
      </div>

      {entry.anatomy && (
        <>
          <div className="equation">
            <PartPlate parent={entry.hanzi} tone="a" />
            <span className="op" aria-hidden="true">
              +
            </span>
            <PartPlate parent={entry.hanzi} tone="b" />
          </div>
          <p className="tip">
            <span className="tag">Mẹo nhớ</span>
            {entry.anatomy.tip}
          </p>
        </>
      )}

      {entry.example && (
        <p className="example">
          <span lang="zh-Hans" className="zh">
            {entry.example.zh}
          </span>
          <span className="py">{entry.example.py}</span>
          <span>{entry.example.vi}</span>
        </p>
      )}

      {!single && (
        <ul className="word-chars">
          {chars.map((c) => (
            <li key={c}>
              {ENTRY_BY_ID.has(c) ? (
                <button type="button" className="chip" onClick={() => onPick(c)}>
                  <span lang="zh-Hans">{c}</span> {ENTRY_BY_ID.get(c)!.vi.split(';')[0]}
                </button>
              ) : (
                <span className="chip plain">
                  <span lang="zh-Hans">{c}</span> chưa có trong demo
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        <button type="button" className="icon-btn" onClick={() => speak(entry.hanzi)} disabled={!canSpeak} aria-label={`Nghe phát âm ${entry.pinyin}`}>
          <IconSpeaker />
        </button>
        {single && STROKE_CHARS.has(entry.hanzi) && (
          <button type="button" className="btn ghost" onClick={() => onWrite(entry.hanzi)}>
            Luyện viết chữ này
          </button>
        )}
      </div>
    </>
  );
}
