import { useEffect, useMemo, useState } from 'react';
import { TrainingPlan, WorkoutLog } from '../types/workout';
import { getPlans } from '../services/trainingPlansApi';
import { getLogs } from '../services/workoutLogsApi';
import { ApiRequestError } from '../services/apiClient';
import { buildItemsByDay } from '../utils/calendarItems';
import { addDays, buildWeekGrid, startOfWeek, toISODate, weekRangeLabel, WEEKDAY_NAMES } from '../utils/calendar';
import OverviewRow from '../components/OverviewRow';
import styles from '../styles/CoachOverviewPage.module.scss';

function CoachOverviewPage() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const days = useMemo(() => buildWeekGrid(weekStart), [weekStart]);

  const from = toISODate(weekStart);
  const to = toISODate(addDays(weekStart, 6));
  const todayIso = toISODate(new Date());

  const [showMine, setShowMine] = useState(true);
  const [mine, setMine] = useState<{ from: string; plans: TrainingPlan[]; logs: WorkoutLog[] } | null>(null);
  const [mineError, setMineError] = useState<string | null>(null);

  useEffect(() => {
    if (!showMine) return; // wyłączony wiersz nie pyta serwera
    let active = true;
    setMineError(null);

    Promise.all([getPlans(from, to), getLogs({ from, to })])
      .then(([plans, logs]) => {
        if (active) setMine({ from, plans, logs });
      })
      .catch((e) => {
        if (active) setMineError(e instanceof ApiRequestError ? e.message : 'Nie udało się pobrać Twoich treningów');
      });

    return () => {
      active = false;
    };
  }, [from, to, showMine]);

  // Własny kalendarz: bez viewerId — plany od trenerów oznaczone tak samo jak na /kalendarz.
  const mineItems = useMemo(() => (mine && mine.from === from ? buildItemsByDay(mine.plans, mine.logs) : null), [mine, from]);

  // Etap d: szczegóły kafelka z przejściem do kalendarza. Do tego czasu kliknięcie nic nie robi.
  const handleSelectItem = () => {};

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
        <label className={styles.check}>
          <input type="checkbox" checked={showMine} onChange={(e) => setShowMine(e.target.checked)} />
          Moje treningi
        </label>
      </div>
      {showMine && mineError && <p className={styles.error}>{mineError}</p>}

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
          <tbody>
            {showMine && !mineError && (
              <OverviewRow
                label="Ja"
                days={days}
                itemsByDay={mineItems}
                todayIso={todayIso}
                emptyText="Brak Twoich treningów w tym tygodniu"
                own
                onSelectItem={handleSelectItem}
              />
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CoachOverviewPage;
