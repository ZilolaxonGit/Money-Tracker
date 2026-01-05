// Centralized calculation module
const Calculations = {
  // Get number of days in a month
  getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  },

  // Calculate daily budget from monthly budget
  calculateDailyBudget(monthlyBudget, daysInMonth) {
    return monthlyBudget / daysInMonth;
  },

  // Calculate remaining budget
  calculateRemainingBudget(monthlyBudget, totalSpent) {
    return monthlyBudget - totalSpent;
  },

  // Calculate average daily spending
  calculateAverageDailySpending(totalSpent, numberOfDays) {
    if (numberOfDays === 0) return 0;
    return totalSpent / numberOfDays;
  },

  // Calculate projected end-of-month spending
  calculateProjectedSpending(averageDailySpending, daysInMonth) {
    return averageDailySpending * daysInMonth;
  },

  // Get budget status for a day
  getDayStatus(dailySpent, dailyBudget) {
    if (!dailyBudget) return 'none';
    const percentage = (dailySpent / dailyBudget) * 100;

    if (percentage < 80) return 'good';
    if (percentage <= 100) return 'warning';
    return 'over';
  },

  // Get status color
  getStatusColor(status) {
    const colors = {
      good: '#4CAF50',
      warning: '#FFC107',
      over: '#F44336',
      none: '#E0E0E0'
    };
    return colors[status] || colors.none;
  },

  // Calculate days over/under budget
  calculateBudgetDays(dailyTotals, dailyBudget) {
    let daysOver = 0;
    let daysUnder = 0;

    dailyTotals.forEach(({ total }) => {
      if (total > dailyBudget) {
        daysOver++;
      } else if (total < dailyBudget && total > 0) {
        daysUnder++;
      }
    });

    return { daysOver, daysUnder };
  },

  // Calculate weekly totals
  calculateWeeklyTotals(dailyTotals, year, month) {
    const weeks = {};

    dailyTotals.forEach(({ date, total }) => {
      const dateObj = new Date(date);
      const weekNumber = this.getWeekNumber(dateObj);
      const key = `${year}-W${weekNumber}`;

      if (!weeks[key]) {
        weeks[key] = { week: weekNumber, total: 0 };
      }
      weeks[key].total += total;
    });

    return Object.values(weeks);
  },

  // Get week number
  getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  },

  // Format currency
  formatCurrency(amount) {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' soʻm';
  },

  // Format number
  formatNumber(number) {
    return new Intl.NumberFormat('uz-UZ', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(number);
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Calculations;
}
