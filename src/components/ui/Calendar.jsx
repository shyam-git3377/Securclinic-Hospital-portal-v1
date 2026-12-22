import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

export default function Calendar({ selectedDate, onSelect, markedDates = [], disablePast = false }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(selectedDate ? new Date(selectedDate) : new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells = [];

  // Previous month padding
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, type: 'prev' });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const thisDate = new Date(year, month, d);
    const isToday = thisDate.toDateString() === today.toDateString();
    const isSelected = selectedDate === dateStr;
    const hasEvent = markedDates.includes(dateStr);
    const isPast = disablePast && thisDate < new Date(today.toDateString());
    cells.push({ day: d, dateStr, type: 'current', isToday, isSelected, hasEvent, isPast });
  }

  // Next month padding
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, type: 'next' });
  }

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div className="calendar">
      <div className="calendar__header">
        <button className="calendar__nav-btn" onClick={prevMonth} aria-label="Previous month">
          <ChevronLeft size={16} />
        </button>
        <span className="calendar__month-year">{MONTHS[month]} {year}</span>
        <button className="calendar__nav-btn" onClick={nextMonth} aria-label="Next month">
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="calendar__grid">
        <div className="calendar__weekdays">
          {DAYS.map(d => (
            <div key={d} className="calendar__weekday">{d}</div>
          ))}
        </div>
        <div className="calendar__days">
          {cells.map((cell, i) => {
            let cls = 'calendar__day';
            if (cell.type !== 'current') cls += ' calendar__day--other-month';
            if (cell.isToday) cls += ' calendar__day--today';
            if (cell.isSelected) cls += ' calendar__day--selected';
            if (cell.hasEvent) cls += ' calendar__day--has-event';
            if (cell.isPast) cls += ' calendar__day--disabled';

            return (
              <div
                key={i}
                className={cls}
                onClick={() => cell.type === 'current' && !cell.isPast && onSelect?.(cell.dateStr)}
                aria-label={cell.dateStr}
                role={cell.type === 'current' ? 'button' : undefined}
                tabIndex={cell.type === 'current' && !cell.isPast ? 0 : -1}
                onKeyDown={e => e.key === 'Enter' && cell.type === 'current' && !cell.isPast && onSelect?.(cell.dateStr)}
              >
                {cell.day}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
