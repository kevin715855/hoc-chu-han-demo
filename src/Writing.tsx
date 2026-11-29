import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { ENTRY_BY_ID, PAIRS, STROKE_CHARS } from './data';
import { CharPlate, Glyph, Plate, loadChar, useChar } from './glyph';
import { IconReplay } from './icons';

type Mode = 'watch' | 'trace' | 'free';
type Strictness = 'easy' | 'normal' | 'strict';

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'watch', label: 'Xem', hint: 'Xem thứ tự nét' },
  { id: 'trace', label: 'Tập theo', hint: 'Viết theo bóng chữ' },
  { id: 'free', label: 'Tự viết', hint: 'Viết khi không có bóng' },
];

const LENIENCY: Record<Strictness, number> = { easy: 1.6, normal: 1, strict: 0.65 };
const SAMPLE = [...'家好明休菜药'];

const COLOR = {
  ink: '#1c2233',
  vermilion: '#b43a26',
  outline: '#e6cdc6',
  blue: '#2a4f8f',
};

function pickerChars(group: 'sample' | 'pairs', current: string): string[] {
  const base = group === 'sample' ? SAMPLE : PAIRS.flatMap((p) => p.chars);
  return base.includes(current) ? base : [...base, current];
}

export function Writing({ initial }: { initial: string }) {
  const [group, setGroup] = useState<'sample' | 'pairs'>(PAIRS.some((p) => p.chars.includes(initial)) ? 'pairs' : 'sample');
  const [char, setChar] = useState(STROKE_CHARS.has(initial) ? initial : '家');
  const [mode, setMode] = useState<Mode>('trace');
  const [strict, setStrict] = useState<Strictness>('normal');
  const [runKey, setRunKey] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState<number | null>(null);
  const data = useChar(char);
  const total = data?.strokes.length ?? 0;

  useEffect(() => {
    if (STROKE_CHARS.has(initial)) setChar(initial);
  }, [initial]);

  const pair = useMemo(() => PAIRS.find((p) => p.chars.includes(char)), [char]);
  const entry = ENTRY_BY_ID.get(char);

  const pick = (c: string) => {
    setChar(c);
    setFinished(null);
    setFeedback('');
  };

  return (
    <>
      <header className="topbar">
        <h1>Luyện viết</h1>
        <div className="seg" role="tablist" aria-label="Nhóm chữ">
          <button
            type="button"
            role="tab"
            aria-selected={group === 'sample'}
            onClick={() => {
              setGroup('sample');
              pick(SAMPLE[0]);
            }}
          >
            Chữ mẫu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={group === 'pairs'}
            onClick={() => {
              setGroup('pairs');
              pick(PAIRS[0].chars[0]);
            }}
          >
            Cặp dễ nhầm
          </button>
        </div>
      </header>

      <div className="split">
        <section className="stage" aria-label="Khung viết">
          <ul className="picker" aria-label="Chọn chữ">
            {pickerChars(group, char).map((c) => (
              <li key={c}>
                <button type="button" aria-label={`Chữ ${c}`} aria-pressed={c === char} onClick={() => pick(c)}>
                  <CharPlate ch={c} />
                </button>
              </li>
            ))}
          </ul>

          <div className="controls">
            <div className="seg" role="group" aria-label="Chế độ viết">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mode === m.id}
                  title={m.hint}
                  onClick={() => {
                    setMode(m.id);
                    setFinished(null);
                    setFeedback('');
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {mode !== 'watch' && (
              <label className="select">
                <span>Độ nghiêm khi chấm</span>
                <select value={strict} onChange={(e) => setStrict(e.target.value as Strictness)}>
                  <option value="easy">Dễ</option>
                  <option value="normal">Chuẩn</option>
                  <option value="strict">Nghiêm</option>
                </select>
              </label>
            )}
          </div>

          <WriterBox
            key={`${char}-${mode}-${strict}-${runKey}`}
            char={char}
            mode={mode}
            leniency={LENIENCY[strict]}
            total={total}
            onFeedback={setFeedback}
            onFinish={setFinished}
          />

          <p className="feedback" aria-live="polite">
            {finished !== null
              ? finished === 0
                ? 'Hoàn thành, không sai nét nào.'
                : `Hoàn thành, sai ${finished} lần.`
              : feedback || (mode === 'watch' ? 'Đang chạy thứ tự nét.' : `Viết nét 1 trên ${total || '…'}.`)}
          </p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setFinished(null);
              setFeedback('');
              setRunKey((n) => n + 1);
            }}
          >
            <IconReplay />
            {mode === 'watch' ? 'Phát lại' : 'Làm lại'}
          </button>
        </section>

        <aside className="aside" aria-label="Thông tin chữ">
          <h2>
            <span lang="zh-Hans" className="zh">
              {char}
            </span>{' '}
            <span className="h-sub">{entry ? `${entry.pinyin} · ${entry.vi}` : ''}</span>
          </h2>
          {pair ? (
            <>
              <p className="lead-sm">Các chữ dễ nhầm, cùng cỡ để so nét:</p>
              <ul className="compare">
                {pair.chars.map((c) => (
                  <li key={c} className={c === char ? 'on' : ''}>
                    <Plate small>
                      <Glyph char={c} />
                    </Plate>
                    <p>
                      <strong lang="zh-Hans">{c}</strong> {ENTRY_BY_ID.get(c)?.pinyin}
                      <span>{pair.rule[c]}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ) : entry?.anatomy ? (
            <>
              <p className="lead-sm">Chữ gồm hai phần:</p>
              <Plate size="min(100%, 200px)">
                <Glyph char={char} tinted />
              </Plate>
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
            </>
          ) : null}
        </aside>
      </div>
    </>
  );
}

type Report = { totalMistakes: number; strokeNum: number; strokesRemaining: number };

function WriterBox({
  char,
  mode,
  leniency,
  total,
  onFeedback,
  onFinish,
}: {
  char: string;
  mode: Mode;
  leniency: number;
  total: number;
  onFeedback: (s: string) => void;
  onFinish: (mistakes: number | null) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useLayoutEffect(() => {
    const el = wrap.current!;
    const measure = () => setSize(Math.round(Math.min(el.clientWidth, 440)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el || !size) return;
    el.innerHTML = '';
    const writer = HanziWriter.create(el, char, {
      width: size,
      height: size,
      padding: Math.round(size * 0.07),
      showOutline: mode === 'trace',
      showCharacter: false,
      strokeColor: COLOR.ink,
      radicalColor: COLOR.ink,
      outlineColor: COLOR.outline,
      drawingColor: COLOR.ink,
      highlightColor: COLOR.blue,
      leniency,
      showHintAfterMisses: 3,
      strokeAnimationSpeed: 1.2,
      delayBetweenStrokes: 220,
      charDataLoader: (c, ok, err) => {
        loadChar(c)
          .then(ok as (d: unknown) => void)
          .catch(err);
      },
    });
    onFinish(null);
    if (mode === 'watch') {
      writer.animateCharacter({ onComplete: () => onFeedback('Xong. Bấm Phát lại để xem lần nữa.') });
    } else {
      writer.quiz({
        onCorrectStroke: (r: Report) =>
          onFeedback(r.strokesRemaining > 0 ? `Đúng. Viết nét ${r.strokeNum + 2} trên ${total}.` : ''),
        onMistake: (r: Report) => onFeedback(`Chưa đúng nét ${r.strokeNum + 1}. Thử lại, nét đúng sẽ hiện sau 3 lần sai.`),
        onComplete: (r: { totalMistakes: number }) => onFinish(r.totalMistakes),
      });
    }
    return () => {
      writer.cancelQuiz();
      el.innerHTML = '';
    };
  }, [char, mode, leniency, size, total, onFeedback, onFinish]);

  return (
    <div className="writer-wrap" ref={wrap}>
      <div className="plate writer-plate" style={{ ['--size' as string]: size ? `${size}px` : '100%' }}>
        <svg className="plate-guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="0" x2="100" y2="100" />
          <line x1="100" y1="0" x2="0" y2="100" />
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="0" y1="50" x2="100" y2="50" />
        </svg>
        <div className="writer" ref={host} aria-label={`Khung viết chữ ${char}`} />
      </div>
    </div>
  );
}
