// Dữ liệu cho bản demo. Chưa rà soát bởi người biết tiếng Trung.
// - AUTHORED: mục do dự án soạn (có cấu tạo chữ).
// - vocab.json: HSK 1-3 từ một file tải miễn phí trên mạng, chưa rõ nguồn, đã chuẩn hóa và sửa vài lỗi.
// Dữ liệu nét chữ lấy từ hanzi-writer-data (Arphic Public License, xem public/strokes/ARPHICPL.TXT).
import vocabRaw from './vocab.json';
import { STROKE_CHAR_LIST } from './strokeChars';

export type Part = { ch: string; han: string; meaning: string; pos: string };
export type Anatomy = { parts: [Part, Part]; tip: string };
export type Example = { zh: string; py: string; vi: string };
export type Entry = {
  id: string;
  hanzi: string;
  pinyin: string;
  plain: string;
  vi: string;
  example?: Example;
  anatomy?: Anatomy;
  level?: number;
  note?: string;
  flags?: string[];
};

export const STROKE_CHARS = new Set([...STROKE_CHAR_LIST]);

const AUTHORED: Entry[] = [
  {
    id: '家',
    hanzi: '家',
    pinyin: 'jiā',
    plain: 'jia',
    vi: 'nhà; gia đình',
    example: { zh: '我家有四口人。', py: 'Wǒ jiā yǒu sì kǒu rén.', vi: 'Nhà tôi có bốn người.' },
    anatomy: {
      parts: [
        { ch: '宀', han: 'bộ miên', meaning: 'mái nhà', pos: 'phía trên' },
        { ch: '豕', han: 'bộ thỉ', meaning: 'con lợn', pos: 'phía dưới' },
      ],
      tip: 'Mái nhà ở trên, con lợn ở dưới: có lợn nuôi trong nhà là có cơ ngơi, có tổ ấm.',
    },
  },
  {
    id: '好',
    hanzi: '好',
    pinyin: 'hǎo',
    plain: 'hao',
    vi: 'tốt, hay, khỏe',
    example: { zh: '你好吗？', py: 'Nǐ hǎo ma?', vi: 'Bạn khỏe không?' },
    anatomy: {
      parts: [
        { ch: '女', han: 'bộ nữ', meaning: 'người phụ nữ', pos: 'bên trái' },
        { ch: '子', han: 'bộ tử', meaning: 'đứa con', pos: 'bên phải' },
      ],
      tip: 'Người mẹ bên cạnh đứa con: một cảnh tượng tốt đẹp, nên là “tốt”.',
    },
  },
  {
    id: '明',
    hanzi: '明',
    pinyin: 'míng',
    plain: 'ming',
    vi: 'sáng; hiểu rõ',
    example: { zh: '明天见。', py: 'Míngtiān jiàn.', vi: 'Hẹn mai gặp.' },
    anatomy: {
      parts: [
        { ch: '日', han: 'bộ nhật', meaning: 'mặt trời', pos: 'bên trái' },
        { ch: '月', han: 'bộ nguyệt', meaning: 'mặt trăng', pos: 'bên phải' },
      ],
      tip: 'Mặt trời và mặt trăng đứng cạnh nhau, trời sáng nhất: nghĩa là “sáng”.',
    },
  },
  {
    id: '休',
    hanzi: '休',
    pinyin: 'xiū',
    plain: 'xiu',
    vi: 'nghỉ ngơi',
    example: { zh: '休息一下。', py: 'Xiūxi yíxià.', vi: 'Nghỉ một chút.' },
    anatomy: {
      parts: [
        { ch: '亻', han: 'bộ nhân đứng', meaning: 'người', pos: 'bên trái' },
        { ch: '木', han: 'bộ mộc', meaning: 'cái cây', pos: 'bên phải' },
      ],
      tip: 'Một người dựa lưng vào gốc cây: đang nghỉ ngơi.',
    },
  },
  {
    id: '菜',
    hanzi: '菜',
    pinyin: 'cài',
    plain: 'cai',
    vi: 'rau; món ăn',
    example: { zh: '这个菜很好吃。', py: 'Zhège cài hěn hǎochī.', vi: 'Món này rất ngon.' },
    anatomy: {
      parts: [
        { ch: '艹', han: 'bộ thảo đầu', meaning: 'cỏ cây', pos: 'phía trên' },
        { ch: '采', han: 'chữ thải', meaning: 'hái', pos: 'phía dưới' },
      ],
      tip: 'Bộ cỏ cây ở trên báo hiệu chữ này liên quan đến thực vật; hái từ cây cỏ về ăn là rau.',
    },
  },
  {
    id: '药',
    hanzi: '药',
    pinyin: 'yào',
    plain: 'yao',
    vi: 'thuốc',
    example: { zh: '我要买药。', py: 'Wǒ yào mǎi yào.', vi: 'Tôi muốn mua thuốc.' },
    anatomy: {
      parts: [
        { ch: '艹', han: 'bộ thảo đầu', meaning: 'cỏ cây', pos: 'phía trên' },
        { ch: '约', han: 'chữ ước', meaning: 'hẹn, ước; gợi âm đọc', pos: 'phía dưới' },
      ],
      tip: 'Bộ cỏ cây ở trên vì thuốc ngày xưa làm từ thảo mộc; phần dưới gợi cách đọc gần giống.',
    },
  },
  { id: '己', hanzi: '己', pinyin: 'jǐ', plain: 'ji', vi: 'bản thân, mình' },
  { id: '已', hanzi: '已', pinyin: 'yǐ', plain: 'yi', vi: 'đã (đã … rồi)' },
  { id: '巳', hanzi: '巳', pinyin: 'sì', plain: 'si', vi: 'chi Tỵ (con rắn), một trong 12 địa chi' },
  { id: '土', hanzi: '土', pinyin: 'tǔ', plain: 'tu', vi: 'đất' },
  { id: '士', hanzi: '士', pinyin: 'shì', plain: 'shi', vi: 'sĩ; người có học; chiến sĩ' },
  { id: '未', hanzi: '未', pinyin: 'wèi', plain: 'wei', vi: 'chưa' },
  { id: '末', hanzi: '末', pinyin: 'mò', plain: 'mo', vi: 'cuối, ngọn' },
  { id: '你好', hanzi: '你好', pinyin: 'nǐ hǎo', plain: 'ni hao', vi: 'xin chào' },
  { id: '明天', hanzi: '明天', pinyin: 'míngtiān', plain: 'mingtian', vi: 'ngày mai' },
  { id: '休息', hanzi: '休息', pinyin: 'xiūxi', plain: 'xiuxi', vi: 'nghỉ ngơi' },
  { id: '药店', hanzi: '药店', pinyin: 'yàodiàn', plain: 'yaodian', vi: 'hiệu thuốc' },
  { id: '蔬菜', hanzi: '蔬菜', pinyin: 'shūcài', plain: 'shucai', vi: 'rau củ' },
];

type VocabRow = {
  i: string;
  h: string;
  p: string;
  v: string;
  l: number;
  n?: string;
  x?: { z: string; p: string; t: string };
  f?: string[];
};

const authoredHanzi = new Set(AUTHORED.map((e) => e.hanzi));
const fileLevel = new Map<string, number>();
for (const r of vocabRaw as { h: string; l: number }[]) if (!fileLevel.has(r.h)) fileLevel.set(r.h, r.l);
for (const e of AUTHORED) e.level = fileLevel.get(e.hanzi);

const FROM_FILE: Entry[] = (vocabRaw as VocabRow[])
  .filter((r) => !authoredHanzi.has(r.h))
  .map((r) => ({
    id: r.i,
    hanzi: r.h,
    pinyin: r.p,
    plain: fold(r.p).replace(/[\s'’/]/g, ''),
    vi: r.v,
    level: r.l,
    note: r.n,
    flags: r.f,
    example: r.x ? { zh: r.x.z, py: r.x.p, vi: r.x.t } : undefined,
  }));

export const ENTRIES: Entry[] = [...AUTHORED, ...FROM_FILE];

export const ENTRY_BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));
export const ENTRY_BY_HANZI = new Map<string, Entry>();
for (const e of ENTRIES) if (!ENTRY_BY_HANZI.has(e.hanzi)) ENTRY_BY_HANZI.set(e.hanzi, e);

export type Card = { id: string; fresh: boolean };
export const DECK: Card[] = [
  { id: '家', fresh: false },
  { id: '好', fresh: false },
  { id: '明', fresh: false },
  { id: '休', fresh: true },
  { id: '菜', fresh: true },
  { id: '药', fresh: true },
];

export type Pair = { chars: string[]; rule: Record<string, string> };
export const PAIRS: Pair[] = [
  {
    chars: ['己', '已', '巳'],
    rule: {
      己: 'Nét móc cuối hở hẳn ở phía trên.',
      已: 'Nét móc khép lại một nửa, vẫn còn hở.',
      巳: 'Nét móc khép kín hoàn toàn.',
    },
  },
  {
    chars: ['土', '士'],
    rule: {
      土: 'Nét ngang dưới dài hơn nét ngang trên.',
      士: 'Nét ngang trên dài hơn nét ngang dưới.',
    },
  },
  {
    chars: ['未', '末'],
    rule: {
      未: 'Nét ngang trên ngắn, nét ngang dưới dài.',
      末: 'Nét ngang trên dài, nét ngang dưới ngắn.',
    },
  },
];

export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

const SEARCH_INDEX = ENTRIES.map((e) => ({
  e,
  vi: fold(e.vi),
  py: fold(e.pinyin),
  level: e.level ? `hsk${e.level}` : '',
}));

export function search(q: string): Entry[] {
  const f = fold(q).replace(/\s+/g, '');
  if (!f) return ENTRIES;
  const raw = q.trim();
  return SEARCH_INDEX.filter(
    (x) =>
      x.e.hanzi.includes(raw) ||
      x.e.plain.includes(f) ||
      x.vi.includes(fold(q)) ||
      x.py.replace(/\s+/g, '').includes(f) ||
      x.level === f,
  ).map((x) => x.e);
}

export function speak(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* trình duyệt không hỗ trợ giọng đọc */
  }
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
