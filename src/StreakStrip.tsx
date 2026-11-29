import type { StreakApi } from './streak';

/** Chuỗi ngày: một dải 7 ô giấy, ô đặc là ngày đã ôn, ô viền chu sa là hôm nay. */
export function StreakPanel({ streak }: { streak: StreakApi }) {
  const { count, best, doneToday, week } = streak;
  const line =
    count === 0
      ? 'Chưa có chuỗi. Chấm một thẻ để bắt đầu.'
      : doneToday
        ? 'Hôm nay đã ôn xong, chuỗi được giữ.'
        : 'Ôn một thẻ hôm nay để giữ chuỗi.';
  return (
    <section className="streak" aria-label="Chuỗi ngày ôn tập">
      <p className="streak-count">
        <span className="num big">{count}</span> ngày liên tiếp
      </p>
      <p className="streak-line">{line}</p>
      <ul className="week" aria-label="7 ngày gần nhất">
        {week.map((d) => (
          <li key={d.key} className={`${d.done ? 'done' : ''}${d.today ? ' today' : ''}`}>
            <span className="cell-day" aria-hidden="true" />
            <span className="week-label">{d.label}</span>
            <span className="sr-only">
              {d.label}
              {d.today ? ', hôm nay' : ''}: {d.done ? 'đã ôn' : 'chưa ôn'}
            </span>
          </li>
        ))}
      </ul>
      <p className="streak-best">
        Dài nhất: <span className="num">{best}</span> ngày
      </p>
    </section>
  );
}
