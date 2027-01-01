import { useMemo, useState } from 'react';
import { addDays, buildWeekGrid, startOfWeek, weekRangeLabel, WEEKDAY_NAMES } from '../utils/calendar';
import styles from '../styles/CoachOverviewPage.module.scss';

function CoachOverviewPage() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const days = useMemo(() => buildWeekGrid(weekStart), [weekStart]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Podopieczni</h1>
        <p className={styles.lead}>
          Tydzień wszystkich osób, które prowadzisz, w jednym widoku. Plany układasz i poprawiasz w kalendarzu konkretnej osoby.
        </p>
      </div>

      <div className={styles.toolbar}>
        <h2 className={styles.range} aria-live="polite">
          {weekRangeLabel(weekStart)}
        </h2>
        <div className={styles.nav}>
          <button type="button" aria-label="Poprzedni tydzień" onClick={() => setWeekStart((w) => addDays(w, -7))}>
            ←
          </button>
          <button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))}>
            Dziś
          </button>
          <button type="button" aria-label="Następny tydzień" onClick={() => setWeekStart((w) => addDays(w, 7))}>
            →
          </button>
        </div>
      </div>

      <div className={styles.scroll}>
        <table className={styles.week}>
          <thead>
            <tr>
              <th scope="col" className={styles.whoCol}>
                <span className={styles.srOnly}>Osoba</span>
              </th>
              {days.map((d, i) => (
                <th key={d.iso} scope="col" className={d.isToday ? styles.today : undefined} aria-current={d.isToday ? 'date' : undefined}>
                  {WEEKDAY_NAMES[i]} {d.date.getDate()}
                  {d.isToday && ' · dziś'}
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>
    </div>
  );
}

export default CoachOverviewPage;
