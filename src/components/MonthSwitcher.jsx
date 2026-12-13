import { monthLabel } from '../lib/date.js';

export default function MonthSwitcher({ month, onPrev, onNext, prevDisabled, nextDisabled }) {
  return (
    <div className="month-switcher">
      <button
        type="button"
        className="button button--icon"
        onClick={onPrev}
        disabled={prevDisabled}
        aria-label="Предыдущий месяц"
      >
        ‹
      </button>
      <span className="month-switcher__label">{monthLabel(month)}</span>
      <button
        type="button"
        className="button button--icon"
        onClick={onNext}
        disabled={nextDisabled}
        aria-label="Следующий месяц"
      >
        ›
      </button>
    </div>
  );
}
