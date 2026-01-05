// API communication module
const API = {
  baseURL: 'http://localhost:3000/api',

  // Budget operations
  async getBudget(year, month) {
    const response = await fetch(`${this.baseURL}/budget?year=${year}&month=${month}`);
    return await response.json();
  },

  async saveBudget(year, month, monthlyAmount, daysInMonth) {
    const response = await fetch(`${this.baseURL}/budget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, month, monthlyAmount, daysInMonth })
    });
    return await response.json();
  },

  // Category operations
  async getCategories() {
    const response = await fetch(`${this.baseURL}/categories`);
    return await response.json();
  },

  async createCategory(name, color) {
    const response = await fetch(`${this.baseURL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color })
    });
    if (!response.ok) {
      throw new Error('Failed to create category');
    }
    return await response.json();
  },

  async updateCategory(id, name, color) {
    const response = await fetch(`${this.baseURL}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color })
    });
    return await response.json();
  },

  async deleteCategory(id) {
    const response = await fetch(`${this.baseURL}/categories/${id}`, {
      method: 'DELETE'
    });
    return await response.json();
  },

  // Expense operations
  async getExpenses(year, month) {
    const response = await fetch(`${this.baseURL}/expenses?year=${year}&month=${month}`);
    return await response.json();
  },

  async createExpense(amount, categoryId, note, date) {
    const response = await fetch(`${this.baseURL}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, categoryId, note, date })
    });
    return await response.json();
  },

  async updateExpense(id, amount, categoryId, note, date) {
    const response = await fetch(`${this.baseURL}/expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, categoryId, note, date })
    });
    return await response.json();
  },

  async deleteExpense(id) {
    const response = await fetch(`${this.baseURL}/expenses/${id}`, {
      method: 'DELETE'
    });
    return await response.json();
  },

  // Statistics
  async getStatistics(year, month) {
    const response = await fetch(`${this.baseURL}/statistics?year=${year}&month=${month}`);
    return await response.json();
  }
};
