// Reports and statistics module
const Reports = {
  render(container, data) {
    const {
      monthlyBudget,
      totalSpent,
      dailyBudget,
      dailyTotals,
      daysInMonth,
      year,
      month
    } = data;

    const remaining = Calculations.calculateRemainingBudget(monthlyBudget, totalSpent);
    const daysWithExpenses = dailyTotals.length;
    const averageDaily = Calculations.calculateAverageDailySpending(totalSpent, daysWithExpenses);
    const projected = Calculations.calculateProjectedSpending(averageDaily, daysInMonth);
    const { daysOver, daysUnder } = Calculations.calculateBudgetDays(dailyTotals, dailyBudget);
    const weeklyTotals = Calculations.calculateWeeklyTotals(dailyTotals, year, month);

    let html = `
      <div class="reports">
        <div class="report-section">
          <h3>Monthly Overview</h3>
          <div class="report-grid">
            <div class="report-item">
              <div class="report-label">Monthly Budget</div>
              <div class="report-value">${Calculations.formatCurrency(monthlyBudget)}</div>
            </div>
            <div class="report-item">
              <div class="report-label">Total Spent</div>
              <div class="report-value">${Calculations.formatCurrency(totalSpent)}</div>
            </div>
            <div class="report-item">
              <div class="report-label">Remaining</div>
              <div class="report-value ${remaining < 0 ? 'negative' : 'positive'}">
                ${Calculations.formatCurrency(remaining)}
              </div>
            </div>
            <div class="report-item">
              <div class="report-label">Daily Budget</div>
              <div class="report-value">${Calculations.formatCurrency(dailyBudget)}</div>
            </div>
          </div>
        </div>

        <div class="report-section">
          <h3>Spending Analysis</h3>
          <div class="report-grid">
            <div class="report-item">
              <div class="report-label">Average Daily Spending</div>
              <div class="report-value">${Calculations.formatCurrency(averageDaily)}</div>
            </div>
            <div class="report-item">
              <div class="report-label">Projected Monthly</div>
              <div class="report-value ${projected > monthlyBudget ? 'negative' : ''}">
                ${Calculations.formatCurrency(projected)}
              </div>
            </div>
            <div class="report-item">
              <div class="report-label">Days Over Budget</div>
              <div class="report-value ${daysOver > 0 ? 'negative' : ''}">${daysOver}</div>
            </div>
            <div class="report-item">
              <div class="report-label">Days Under Budget</div>
              <div class="report-value positive">${daysUnder}</div>
            </div>
          </div>
        </div>

        <div class="report-section">
          <h3>Weekly Breakdown</h3>
          <div class="weekly-list">
            ${weeklyTotals.length > 0
              ? weeklyTotals.map(w => `
                <div class="weekly-item">
                  <span>Week ${w.week}</span>
                  <span>${Calculations.formatCurrency(w.total)}</span>
                </div>
              `).join('')
              : '<div class="no-data">No expenses recorded yet</div>'
            }
          </div>
        </div>
      </div>
    `;

    container.innerHTML = html;
  }
};
