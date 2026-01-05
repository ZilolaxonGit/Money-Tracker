// Main application logic
const App = {
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth() + 1,
  budget: null,
  categories: [],
  expenses: [],
  statistics: null,

  // Number formatting utilities
  formatNumberInput(value) {
    // Remove all non-digits
    const number = value.replace(/\D/g, '');
    // Format with spaces as thousand separators
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  },

  parseFormattedNumber(value) {
    // Remove all spaces and convert to number
    return parseFloat(value.replace(/\s/g, '')) || 0;
  },

  setupNumberInput(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    input.addEventListener('input', (e) => {
      const cursorPosition = e.target.selectionStart;
      const oldLength = e.target.value.length;
      const formatted = this.formatNumberInput(e.target.value);
      e.target.value = formatted;

      // Adjust cursor position after formatting
      const newLength = formatted.length;
      const diff = newLength - oldLength;
      e.target.setSelectionRange(cursorPosition + diff, cursorPosition + diff);
    });
  },

  async init() {
    await this.loadData();
    this.setupEventListeners();
    this.render();
  },

  async loadData() {
    try {
      [this.budget, this.categories, this.expenses, this.statistics] = await Promise.all([
        API.getBudget(this.currentYear, this.currentMonth),
        API.getCategories(),
        API.getExpenses(this.currentYear, this.currentMonth),
        API.getStatistics(this.currentYear, this.currentMonth)
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  },

  setupEventListeners() {
    // Month navigation
    document.getElementById('prev-month').addEventListener('click', () => this.changeMonth(-1));
    document.getElementById('next-month').addEventListener('click', () => this.changeMonth(1));

    // Budget button
    document.getElementById('set-budget-btn').addEventListener('click', () => this.showBudgetModal());

    // Category button
    document.getElementById('manage-categories-btn').addEventListener('click', () => this.showCategoriesModal());

    // Add expense button
    document.getElementById('add-expense-btn').addEventListener('click', () => this.showExpenseModal());

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
    });

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => this.closeAllModals());
    });

    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeAllModals();
        }
      });
    });
  },

  async changeMonth(delta) {
    this.currentMonth += delta;
    if (this.currentMonth < 1) {
      this.currentMonth = 12;
      this.currentYear--;
    } else if (this.currentMonth > 12) {
      this.currentMonth = 1;
      this.currentYear++;
    }
    await this.loadData();
    this.render();
  },

  render() {
    this.renderHeader();
    this.renderSummary();
    this.renderCalendar();
    this.renderReports();
  },

  renderHeader() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('current-month').textContent =
      `${monthNames[this.currentMonth - 1]} ${this.currentYear}`;
  },

  renderSummary() {
    const monthlyBudget = this.budget ? this.budget.monthly_amount : 0;
    const totalSpent = this.statistics ? this.statistics.monthlyTotal : 0;
    const remaining = monthlyBudget - totalSpent;

    document.getElementById('monthly-budget').textContent = Calculations.formatCurrency(monthlyBudget);
    document.getElementById('total-spent').textContent = Calculations.formatCurrency(totalSpent);
    document.getElementById('remaining-budget').textContent = Calculations.formatCurrency(remaining);

    const remainingEl = document.getElementById('remaining-budget');
    remainingEl.className = remaining < 0 ? 'negative' : 'positive';
  },

  renderCalendar() {
    const dailyBudget = this.budget ? this.budget.daily_amount : 0;
    const dailyTotals = {};

    if (this.statistics && this.statistics.dailyTotals) {
      this.statistics.dailyTotals.forEach(({ date, total }) => {
        dailyTotals[date] = total;
      });
    }

    const container = document.getElementById('calendar-container');
    Calendar.init(
      container,
      this.currentYear,
      this.currentMonth,
      dailyBudget,
      dailyTotals,
      (date) => this.showDayExpenses(date)
    );
  },

  renderReports() {
    const container = document.getElementById('reports-container');
    const daysInMonth = Calculations.getDaysInMonth(this.currentYear, this.currentMonth);

    Reports.render(container, {
      monthlyBudget: this.budget ? this.budget.monthly_amount : 0,
      totalSpent: this.statistics ? this.statistics.monthlyTotal : 0,
      dailyBudget: this.budget ? this.budget.daily_amount : 0,
      dailyTotals: this.statistics ? this.statistics.dailyTotals : [],
      daysInMonth,
      year: this.currentYear,
      month: this.currentMonth
    });
  },

  switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}-tab`).classList.add('active');
  },

  showBudgetModal() {
    const modal = document.getElementById('budget-modal');
    const input = document.getElementById('budget-amount');
    input.value = this.budget ? this.formatNumberInput(this.budget.monthly_amount.toString()) : '';
    modal.classList.add('active');

    // Setup number formatting for budget input
    this.setupNumberInput('budget-amount');

    input.focus();

    document.getElementById('budget-form').onsubmit = async (e) => {
      e.preventDefault();
      const amount = this.parseFormattedNumber(input.value);
      if (amount > 0) {
        const daysInMonth = Calculations.getDaysInMonth(this.currentYear, this.currentMonth);
        await API.saveBudget(this.currentYear, this.currentMonth, amount, daysInMonth);
        await this.loadData();
        this.render();
        this.closeAllModals();
      }
    };
  },

  showCategoriesModal() {
    const modal = document.getElementById('categories-modal');
    modal.classList.add('active');
    this.renderCategoriesList();

    document.getElementById('category-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('category-name').value.trim();
      const color = document.getElementById('category-color').value;

      if (name) {
        try {
          await API.createCategory(name, color);
          this.categories = await API.getCategories();
          this.renderCategoriesList();
          document.getElementById('category-form').reset();
        } catch (error) {
          alert('Failed to create category. It may already exist or there was a server error.');
          console.error('Category creation error:', error);
        }
      }
    };
  },

  renderCategoriesList() {
    const container = document.getElementById('categories-list');
    container.innerHTML = this.categories.map(cat => `
      <div class="category-item">
        <div class="category-info">
          <span class="category-color" style="background: ${cat.color}"></span>
          <span class="category-name">${cat.name}</span>
        </div>
        <button class="delete-btn" data-id="${cat.id}">Delete</button>
      </div>
    `).join('');

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (confirm('Delete this category? All expenses with this category will also be deleted.')) {
          await API.deleteCategory(btn.dataset.id);
          this.categories = await API.getCategories();
          this.renderCategoriesList();
        }
      });
    });
  },

  showExpenseModal(expense = null, date = null) {
    const modal = document.getElementById('expense-modal');
    const form = document.getElementById('expense-form');
    const title = document.getElementById('expense-modal-title');

    title.textContent = expense ? 'Edit Expense' : 'Add Expense';

    // Populate category dropdown
    const categorySelect = document.getElementById('expense-category');
    categorySelect.innerHTML = this.categories.map(cat =>
      `<option value="${cat.id}">${cat.name}</option>`
    ).join('');

    // Populate form
    if (expense) {
      document.getElementById('expense-amount').value = this.formatNumberInput(expense.amount.toString());
      document.getElementById('expense-category').value = expense.category_id;
      document.getElementById('expense-note').value = expense.note || '';
      document.getElementById('expense-date').value = expense.date;
    } else {
      form.reset();
      const defaultDate = date || `${this.currentYear}-${String(this.currentMonth).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
      document.getElementById('expense-date').value = defaultDate;
    }

    // Setup number formatting for expense amount input
    this.setupNumberInput('expense-amount');

    modal.classList.add('active');

    form.onsubmit = async (e) => {
      e.preventDefault();
      const amount = this.parseFormattedNumber(document.getElementById('expense-amount').value);
      const categoryId = parseInt(document.getElementById('expense-category').value);
      const note = document.getElementById('expense-note').value.trim();
      const expenseDate = document.getElementById('expense-date').value;

      if (expense) {
        await API.updateExpense(expense.id, amount, categoryId, note, expenseDate);
      } else {
        await API.createExpense(amount, categoryId, note, expenseDate);
      }

      await this.loadData();
      this.render();
      this.closeAllModals();
    };
  },

  showDayExpenses(date) {
    const modal = document.getElementById('day-expenses-modal');
    const container = document.getElementById('day-expenses-list');
    const dateTitle = document.getElementById('day-expenses-date');

    const dayExpenses = this.expenses.filter(e => e.date === date);
    dateTitle.textContent = new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (dayExpenses.length === 0) {
      container.innerHTML = '<div class="no-data">No expenses for this day</div>';
    } else {
      container.innerHTML = dayExpenses.map(expense => `
        <div class="expense-item">
          <div class="expense-info">
            <span class="expense-category" style="background: ${expense.category_color}">
              ${expense.category_name}
            </span>
            <span class="expense-amount">${Calculations.formatCurrency(expense.amount)}</span>
          </div>
          ${expense.note ? `<div class="expense-note">${expense.note}</div>` : ''}
          <div class="expense-actions">
            <button class="edit-btn" data-id="${expense.id}">Edit</button>
            <button class="delete-btn" data-id="${expense.id}">Delete</button>
          </div>
        </div>
      `).join('');

      container.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const expense = this.expenses.find(e => e.id === parseInt(btn.dataset.id));
          this.closeAllModals();
          this.showExpenseModal(expense);
        });
      });

      container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this expense?')) {
            await API.deleteExpense(btn.dataset.id);
            await this.loadData();
            this.render();
            this.showDayExpenses(date);
          }
        });
      });
    }

    modal.classList.add('active');

    document.getElementById('add-day-expense-btn').onclick = () => {
      this.closeAllModals();
      this.showExpenseModal(null, date);
    };
  },

  closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
