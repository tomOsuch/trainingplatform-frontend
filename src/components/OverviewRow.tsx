import { ReactNode } from 'react';
import { CalendarItem } from '../types/workout';
import { CalendarDay } from '../utils/calendar';
import { isUnresolved } from '../utils/overview';
import CalendarTile from './CalendarTile';
import styles from '../styles/CoachOverviewPage.module.scss';

interface OverviewRowProps {
  label: ReactNode;
  meta?: ReactNode;
  days: CalendarDay[];
  itemsByDay: Map<string, CalendarItem[]> | null;
  todayIso: string;
  emptyText: string;
  own?: boolean;
  onSelectItem: (item: CalendarItem) => void;
}

function OverviewRow({ label, meta, days, itemsByDay, todayIso, emptyText, own = false, onSelectItem }: OverviewRowProps) {
  const hasItems = itemsByDay !== null && days.some((d) => (itemsByDay.get(d.iso)?.length ?? 0) > 0);

  return (
    <tr className={own ? styles.ownRow : undefined}>
      <th scope="row" className={styles.who}>
        <span className={styles.person}>{label}</span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </th>

      {itemsByDay === null ? (
        <td colSpan={days.length} className={styles.rowNote}>
          Ładowanie…
        </td>
      ) : !hasItems ? (
        <td colSpan={days.length} className={styles.rowNote}>
          {emptyText}
        </td>
      ) : (
        days.map((d) => (
          <td key={d.iso} className={d.isToday ? styles.todayCell : undefined}>
            {(itemsByDay.get(d.iso) ?? []).map((item) => (
              <CalendarTile key={item.key} item={item} onClick={onSelectItem} unresolved={isUnresolved(item, todayIso)} />
            ))}
          </td>
        ))
      )}
    </tr>
  );
}

export default OverviewRow;
