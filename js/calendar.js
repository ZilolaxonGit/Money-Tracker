// Calendar view module
const Calendar = {
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth() + 1,
  dailyTotals: {},
  dailyBudget: 0,
  onDayClick: null,

  init(container, year, month, dailyBudget, dailyTotals, onDayClick) {
    this.currentYear = year;
    this.currentMonth = month;
    this.dailyBudget = dailyBudget;
    this.dailyTotals = dailyTotals;
    this.onDayClick = onDayClick;
    this.render(container);
  },

  render(container) {
    const daysInMonth = Calculations.getDaysInMonth(this.currentYear, this.currentMonth);
    const firstDay = new Date(this.currentYear, this.currentMonth - 1, 1).getDay();

    let html = '<div class="calendar">';

    // Day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    html += '<div class="calendar-header">';
    dayNames.forEach(day => {
      html += `<div class="calendar-day-name">${day}</div>`;
    });
    html += '</div>';

    // Calendar grid
    html += '<div class="calendar-grid">';

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      html += '<div class="calendar-day empty"></div>';
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${this.currentYear}-${String(this.currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayTotal = this.dailyTotals[dateStr] || 0;
      const dayOfWeek = new Date(this.currentYear, this.currentMonth - 1, day).getDay();

      const isToday = this.isToday(day);
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      let classes = ['calendar-day'];
      if (isToday) classes.push('today');
      if (isWeekend) classes.push('weekend');

      const spentHTML = dayTotal > 0
        ? `<div class="day-spent">${Calculations.formatCurrency(dayTotal)}</div>`
        : '';

      const budgetHTML = this.dailyBudget > 0
        ? `<div class="day-budget">Budget: ${Calculations.formatCurrency(this.dailyBudget)}</div>`
        : '';

      html += `
        <div class="${classes.join(' ')}" data-date="${dateStr}">
          <div class="day-number">${day}</div>
          ${spentHTML}
          ${budgetHTML}
        </div>
      `;
    }

    html += '</div></div>';
    container.innerHTML = html;

    // Add click handlers
    container.querySelectorAll('.calendar-day:not(.empty)').forEach(dayEl => {
      dayEl.addEventListener('click', () => {
        const date = dayEl.dataset.date;
        if (this.onDayClick) {
          this.onDayClick(date);
        }
      });
    });
  },

  isToday(day) {
    const today = new Date();
    return today.getFullYear() === this.currentYear &&
           today.getMonth() + 1 === this.currentMonth &&
           today.getDate() === day;
  }
};
