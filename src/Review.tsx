import { useCallback, useEffect, useRef, useState } from 'react';
import { DECK, ENTRY_BY_ID, canSpeak, speak, type Entry } from './data';
import { CharPlate, Glyph, Plate, PartPlate } from './glyph';
import { IconReplay, IconSpeaker } from './icons';
import { StreakPanel } from './StreakStrip';
import type { StreakApi } from './streak';

type Rating = 'again' | 'hard' | 'good' | 'easy';

const RATINGS: { id: Rating; label: string; key: string }[] = [
  { id: 'again', label: 'Lại', key: '1' },
  { id: 'hard', label: 'Khó', key: '2' },
  { id: 'good', label: 'Được', key: '3' },
  { id: 'easy', label: 'Dễ', key: '4' },
];

export function Review({ onWrite, streak }: { onWrite: (char: string) => void; streak: StreakApi }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flipCount, setFlipCount] = useState(0);
  const [results, setResults] = useState<Rating[]>([]);
  const backRef = useRef<HTMLDivElement>(null);

  const done = index >= DECK.length;
  const card = done ? null : DECK[index];
  const entry = card ? ENTRY_BY_ID.get(card.id)! : null;

  const flip = useCallback(() => {
    setFlipped(true);
    setFlipCount((n) => n + 1);
  }, []);

  const { markToday } = streak;
  const rate = useCallback(
    (r: Rating) => {
      setResults((prev) => [...prev, r]);
      setIndex((i) => i + 1);
      setFlipped(false);
      markToday();
    },
    [markToday],
  );

  useEffect(() => {
    if (flipped) backRef.current?.focus({ preventScroll: true });
  }, [flipped]);

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      if (!flipped && (e.key === ' ' || e.key === 'Enter') && t === document.body) {
        e.preventDefault();
        flip();
      } else if (flipped) {
        const hit = RATINGS.find((r) => r.key === e.key);
        if (hit) rate(hit.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, flipped, flip, rate]);

  const restart = () => {
    setIndex(0);
    setFlipped(false);
    setResults([]);
  };

  if (done) return <Summary results={results} onRestart={restart} onWrite={onWrite} streak={streak} />;

  const reviewed = index;
  const freshLeft = DECK.slice(index).filter((c) => c.fresh).length;
  const dueLeft = DECK.length - index - freshLeft;

  return (
    <>
      <header className="topbar">
        <h1>Hôm nay</h1>
        <dl className="stats" aria-label="Tiến độ phiên ôn">
          <div>
            <dt>Thẻ</dt>
            <dd className="num">
              {reviewed + 1}/{DECK.length}
            </dd>
          </div>
          <div>
            <dt>Ôn lại</dt>
            <dd className="num">{dueLeft}</dd>
          </div>
          <div>
            <dt>Mới</dt>
            <dd className="num">{freshLeft}</dd>
          </div>
          <div className={streak.count > 0 && !streak.doneToday ? 'at-risk' : undefined}>
            <dt>Chuỗi</dt>
            <dd className="num">
              {streak.count}
              <span className="unit"> ngày</span>
            </dd>
          </div>
        </dl>
      </header>
      <div className="cells" role="progressbar" aria-valuemin={0} aria-valuemax={DECK.length} aria-valuenow={reviewed}>
        {DECK.map((c, i) => (
          <span key={c.id} className={i < reviewed ? 'cell done' : i === reviewed ? 'cell now' : 'cell'} />
        ))}
      </div>

      <div className="split">
        <section className="stage" aria-label="Thẻ ôn tập">
          <Plate size="min(100%, 380px, 42dvh)">
            <Glyph char={entry!.hanzi} tinted={flipped} reveal={flipped ? flipCount : undefined} />
          </Plate>

          {!flipped ? (
            <div className="front">
              <p className="prompt">Chữ này đọc và có nghĩa là gì?</p>
              <button type="button" className="btn primary" onClick={flip}>
                Lật thẻ
                <kbd>Space</kbd>
              </button>
            </div>
          ) : (
            <div className="back" ref={backRef} tabIndex={-1} aria-live="polite">
              <Reading entry={entry!} />
              <InlineAnatomy entry={entry!} />
              <div className="rate" role="group" aria-label="Bạn nhớ chữ này đến đâu?">
                {RATINGS.map((r) => (
                  <button key={r.id} type="button" className={`rate-btn ${r.id}`} onClick={() => rate(r.id)}>
                    <span>{r.label}</span>
                    <kbd>{r.key}</kbd>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <Anatomy entry={entry!} open={flipped} onWrite={onWrite} />
      </div>
    </>
  );
}

function Reading({ entry }: { entry: Entry }) {
  return (
    <>
      <div className="reading">
        <p className="pinyin" lang="zh-Latn-pinyin">
          {entry.pinyin}
        </p>
        <button
          type="button"
          className="icon-btn"
          onClick={() => speak(entry.hanzi)}
          disabled={!canSpeak}
          aria-label={`Nghe phát âm ${entry.pinyin}`}
        >
          <IconSpeaker />
        </button>
      </div>
      <p className="meaning">{entry.vi}</p>
      {entry.example && (
        <p className="example">
          <span lang="zh-Hans" className="zh">
            {entry.example.zh}
          </span>
          <span className="py">{entry.example.py}</span>
          <span>{entry.example.vi}</span>
        </p>
      )}
    </>
  );
}

/** Bản gọn của cấu tạo, chỉ hiện trên màn hình hẹp, nằm ngay trước nút chấm. */
function InlineAnatomy({ entry }: { entry: Entry }) {
  if (!entry.anatomy) return null;
  return (
    <div className="inline-anatomy" aria-label="Cấu tạo chữ">
      <div className="equation">
        <PartPlate parent={entry.hanzi} tone="a" />
        <span className="op" aria-hidden="true">
          +
        </span>
        <PartPlate parent={entry.hanzi} tone="b" />
      </div>
      <ul className="parts">
        {entry.anatomy.parts.map((p, i) => (
          <li key={p.ch}>
            <span className={`swatch ${i === 0 ? 'a' : 'b'}`} aria-hidden="true" />
            <span>
              <strong lang="zh-Hans">{p.ch}</strong> · {p.meaning}
              <span className="pos">{p.pos}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Anatomy({ entry, open, onWrite }: { entry: Entry; open: boolean; onWrite: (c: string) => void }) {
  return (
    <aside className="aside aside-review" aria-label="Cấu tạo chữ">
      <h2>Cấu tạo</h2>
      {!open || !entry.anatomy ? (
        <p className="empty">Lật thẻ để xem chữ này được ghép từ những phần nào.</p>
      ) : (
        <>
          <div className="equation" aria-label={`${entry.anatomy.parts[0].ch} cộng ${entry.anatomy.parts[1].ch} thành ${entry.hanzi}`}>
            <PartPlate parent={entry.hanzi} tone="a" />
            <span className="op" aria-hidden="true">
              +
            </span>
            <PartPlate parent={entry.hanzi} tone="b" />
          </div>
          <ul className="parts">
            {entry.anatomy.parts.map((p, i) => (
              <li key={p.ch}>
                <span className={`swatch ${i === 0 ? 'a' : 'b'}`} aria-hidden="true" />
                <span>
                  <strong lang="zh-Hans">{p.ch}</strong> · {p.han} · {p.meaning}
                  <span className="pos">{p.pos}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="tip">
            <span className="tag">Mẹo nhớ</span>
            {entry.anatomy.tip}
          </p>
          <p className="note">Gợi ý để nhớ, không phải nguồn gốc lịch sử của chữ. Dữ liệu mẫu, chưa rà soát.</p>
          <button type="button" className="btn ghost" onClick={() => onWrite(entry.hanzi)}>
            <IconReplay />
            Luyện viết chữ này
          </button>
        </>
      )}
    </aside>
  );
}

function Summary({
  results,
  onRestart,
  onWrite,
  streak,
}: {
  results: Rating[];
  onRestart: () => void;
  onWrite: (c: string) => void;
  streak: StreakApi;
}) {
  const count = (r: Rating) => results.filter((x) => x === r).length;
  const weak = DECK.filter((_, i) => results[i] === 'again' || results[i] === 'hard');
  return (
    <>
      <header className="topbar">
        <h1>Hôm nay</h1>
      </header>
      <div className="summary">
        <h2>Xong phiên ôn</h2>
        <p className="lead">
          Bạn đã ôn <span className="num">{results.length}</span> thẻ.
        </p>
        <StreakPanel streak={streak} />
        <dl className="tally">
          {RATINGS.map((r) => (
            <div key={r.id} className={`tally-item ${r.id}`}>
              <dt>{r.label}</dt>
              <dd className="num">{count(r.id)}</dd>
            </div>
          ))}
        </dl>
        {weak.length > 0 ? (
          <>
            <h3>Chữ nên viết lại</h3>
            <ul className="weak">
              {weak.map((c) => (
                <li key={c.id}>
                  <button type="button" className="weak-btn" onClick={() => onWrite(c.id)}>
                    <CharPlate ch={c.id} />
                    <span>{ENTRY_BY_ID.get(c.id)!.pinyin}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="empty">Bạn nhớ hết các chữ trong phiên này.</p>
        )}
        <button type="button" className="btn primary" onClick={onRestart}>
          Ôn lại từ đầu
        </button>
      </div>
    </>
  );
}
