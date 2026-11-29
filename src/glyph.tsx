import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { STROKE_CHARS } from './data';

export type CharData = { strokes: string[]; medians: number[][][]; radStrokes?: number[] };

const cache = new Map<string, CharData>();

export function loadChar(char: string): Promise<CharData> {
  const hit = cache.get(char);
  if (hit) return Promise.resolve(hit);
  return fetch(`${import.meta.env.BASE_URL}strokes/${encodeURIComponent(char)}.json`)
    .then((r) => {
      if (!r.ok) throw new Error('no stroke data');
      return r.json() as Promise<CharData>;
    })
    .then((d) => {
      cache.set(char, d);
      return d;
    });
}

export function useChar(char: string): CharData | null {
  const [data, setData] = useState<CharData | null>(cache.get(char) ?? null);
  useEffect(() => {
    let live = true;
    const hit = cache.get(char);
    if (hit) {
      setData(hit);
      return;
    }
    setData(null);
    loadChar(char)
      .then((d) => live && setData(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [char]);
  return data;
}

/** Ô 米字格: viền liền, chữ thập và hai đường chéo nét đứt. Mọi chữ lớn trong app nằm trong ô này. */
export function Plate({
  size,
  children,
  small,
  tiny,
}: {
  size?: number | string;
  children: ReactNode;
  small?: boolean;
  tiny?: boolean;
}) {
  const style = size ? ({ '--size': typeof size === 'number' ? `${size}px` : size } as CSSProperties) : undefined;
  return (
    <div className={tiny ? 'plate plate-tiny' : small ? 'plate plate-small' : 'plate'} style={style}>
      <svg className="plate-guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="0" x2="100" y2="100" />
        <line x1="100" y1="0" x2="0" y2="100" />
        <line x1="50" y1="0" x2="50" y2="100" />
        <line x1="0" y1="50" x2="100" y2="50" />
      </svg>
      {children}
    </div>
  );
}

/** Chữ vẽ từ dữ liệu nét. tinted: tô thành phần bộ thủ. reveal: nét hiện dần theo thứ tự nét. */
export function Glyph({ char, tinted, reveal }: { char: string; tinted?: boolean; reveal?: number }) {
  const data = useChar(char);
  if (!data) {
    return (
      <span className="glyph-text" lang="zh-Hans">
        {char}
      </span>
    );
  }
  const rad = new Set(data.radStrokes ?? []);
  return (
    <svg
      className={`glyph${tinted ? ' tinted' : ''}${reveal !== undefined ? ' reveal' : ''}`}
      viewBox="0 0 1024 1024"
      role="img"
      aria-label={char}
    >
      <g transform="scale(1,-1) translate(0,-900)">
        {data.strokes.map((d, i) => (
          <path
            key={`${reveal ?? 0}-${i}`}
            d={d}
            className={rad.has(i) ? 'is-a' : 'is-b'}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}

/** Một chữ trong danh sách hoặc bộ chọn: luôn nằm trong ô 米字格 nhỏ. */
export function CharPlate({ ch }: { ch: string }) {
  return (
    <Plate tiny>
      {STROKE_CHARS.has(ch) ? (
        <Glyph char={ch} />
      ) : (
        <span className="glyph-text" lang="zh-Hans">
          {ch}
        </span>
      )}
    </Plate>
  );
}

/**
 * Một thành phần của chữ, vẽ từ chính dữ liệu nét của chữ cha:
 * tone a = các nét bộ thủ (radStrokes), tone b = các nét còn lại; phần kia hiện mờ để thấy vị trí.
 */
export function PartPlate({ parent, tone }: { parent: string; tone: 'a' | 'b' }) {
  const data = useChar(parent);
  return (
    <Plate small>
      {data ? (
        <svg className="glyph part-glyph" viewBox="0 0 1024 1024" role="img" aria-label={`Thành phần ${tone === 'a' ? 'thứ nhất' : 'thứ hai'} của chữ ${parent}`}>
          <g transform="scale(1,-1) translate(0,-900)">
            {data.strokes.map((d, i) => {
              const isRad = (data.radStrokes ?? []).includes(i);
              const own = tone === 'a' ? isRad : !isRad;
              return <path key={i} d={d} className={own ? `own-${tone}` : 'ghost'} />;
            })}
          </g>
        </svg>
      ) : null}
    </Plate>
  );
}
