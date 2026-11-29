import { useMemo, useRef, useState } from 'react';
import { ENTRY_BY_HANZI, STROKE_CHARS, canSpeak, search, speak, type Entry } from './data';
import { CharPlate, Glyph, PartPlate, Plate } from './glyph';
import { IconSearch, IconSpeaker } from './icons';

export function Lookup({ onWrite }: { onWrite: (char: string) => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('家');
  const [limit, setLimit] = useState(40);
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
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(40);
            }}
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
              Không có kết quả cho “{q}”. Thử “nhà”, “hao”, “hsk2” hoặc 休.
            </p>
          ) : (
            <>
            <p className="count" aria-live="polite">
              <span className="num">{results.length}</span> kết quả
            </p>
            <ul className="results">
              {results.slice(0, limit).map((e) => (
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
                    <span className="vi">
                      {e.vi}
                      {e.level ? <span className="lvl"> · HSK {e.level}</span> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {results.length > limit && (
              <button type="button" className="btn ghost more" onClick={() => setLimit((n) => n + 40)}>
                Hiện thêm {Math.min(40, results.length - limit)} mục
              </button>
            )}
            </>
          )}
          <p className="source-note">
            Từ vựng HSK 1–3 lấy từ một file tải miễn phí trên mạng, chưa rõ nguồn và chưa được người biết tiếng Trung rà soát.
          </p>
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
      <p className="meaning">
        {entry.vi}
        {entry.level ? <span className="lvl"> · HSK {entry.level}</span> : null}
      </p>
      {entry.note && <p className="note">Ghi chú: {entry.note}</p>}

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

      {single && !entry.anatomy && <p className="note">Chưa có giải thích cấu tạo cho chữ này.</p>}

      {entry.example && (
        <p className="example">
          <span lang="zh-Hans" className="zh">
            {entry.example.zh}
          </span>
          <span className="py">{entry.example.py}</span>
          <span>{entry.example.vi}</span>
        </p>
      )}

      {entry.flags && entry.flags.length > 0 && (
        <p className="flag">
          <span className="tag">Cần rà soát</span>
          {entry.flags.join('. ')}.
        </p>
      )}

      {!single && chars.some((c) => ENTRY_BY_HANZI.has(c)) && (
        <ul className="word-chars" aria-label="Các chữ trong từ">
          {[...new Set(chars)]
            .filter((c) => ENTRY_BY_HANZI.has(c))
            .map((c) => (
              <li key={c}>
                <button type="button" className="chip" onClick={() => onPick(ENTRY_BY_HANZI.get(c)!.id)}>
                  <span lang="zh-Hans">{c}</span> {ENTRY_BY_HANZI.get(c)!.vi.split(/[;,]/)[0]}
                </button>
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
