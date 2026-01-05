const http = require('http');
const fs = require('fs');
const path = require('path');

// JSON file storage
const DATA_FILE = 'data.json';

// Initialize data structure
let data = {
  budgets: [],
  categories: [],
  expenses: []
};

// Load data from file
if (fs.existsSync(DATA_FILE)) {
  try {
    data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// Initialize default categories if none exist
if (data.categories.length === 0) {
  data.categories = [
    { id: 1, name: 'Food', color: '#4CAF50', created_at: new Date().toISOString() },
    { id: 2, name: 'Transport', color: '#2196F3', created_at: new Date().toISOString() },
    { id: 3, name: 'Shopping', color: '#FF9800', created_at: new Date().toISOString() },
    { id: 4, name: 'Entertainment', color: '#9C27B0', created_at: new Date().toISOString() },
    { id: 5, name: 'Bills', color: '#F44336', created_at: new Date().toISOString() },
    { id: 6, name: 'Other', color: '#607D8B', created_at: new Date().toISOString() }
  ];
  saveData();
}

function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

function getNextId(array) {
  return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
}

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Serve static files
  if (req.method === 'GET' && !req.url.startsWith('/api/')) {
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './index.html';

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
      if (error) {
        if (error.code === 'ENOENT') {
          res.writeHead(404);
          res.end('File not found');
        } else {
          res.writeHead(500);
          res.end('Server error: ' + error.code);
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
    return;
  }

  // API routes
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    try {
      const parsedBody = body ? JSON.parse(body) : {};

      // Budget endpoints
      if (req.url.startsWith('/api/budget') && req.method === 'GET') {
        const urlParams = new URLSearchParams(req.url.split('?')[1]);
        const year = parseInt(urlParams.get('year'));
        const month = parseInt(urlParams.get('month'));

        const budget = data.budgets.find(b => b.year === year && b.month === month);
        sendJSON(res, budget || null);
      } else if (req.url === '/api/budget' && req.method === 'POST') {
        const { year, month, monthlyAmount, daysInMonth } = parsedBody;
        const dailyAmount = monthlyAmount / daysInMonth;

        const existingIndex = data.budgets.findIndex(b => b.year === year && b.month === month);
        const budgetData = {
          id: existingIndex >= 0 ? data.budgets[existingIndex].id : getNextId(data.budgets),
          year,
          month,
          monthly_amount: monthlyAmount,
          daily_amount: dailyAmount,
          days_in_month: daysInMonth,
          created_at: new Date().toISOString()
        };

        if (existingIndex >= 0) {
          data.budgets[existingIndex] = budgetData;
        } else {
          data.budgets.push(budgetData);
        }

        saveData();
        sendJSON(res, { success: true });
      }

      // Category endpoints
      else if (req.url === '/api/categories' && req.method === 'GET') {
        const categories = data.categories.sort((a, b) => a.name.localeCompare(b.name));
        sendJSON(res, categories);
      } else if (req.url === '/api/categories' && req.method === 'POST') {
        const { name, color } = parsedBody;

        // Check for duplicate names
        if (data.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Category already exists' }));
          return;
        }

        const newCategory = {
          id: getNextId(data.categories),
          name,
          color,
          created_at: new Date().toISOString()
        };

        data.categories.push(newCategory);
        saveData();
        sendJSON(res, newCategory);
      } else if (req.url.startsWith('/api/categories/') && req.method === 'PUT') {
        const id = parseInt(req.url.split('/')[3]);
        const { name, color } = parsedBody;

        const category = data.categories.find(c => c.id === id);
        if (category) {
          category.name = name;
          category.color = color;
          saveData();
          sendJSON(res, { success: true });
        } else {
          res.writeHead(404);
          res.end('Category not found');
        }
      } else if (req.url.startsWith('/api/categories/') && req.method === 'DELETE') {
        const id = parseInt(req.url.split('/')[3]);

        data.categories = data.categories.filter(c => c.id !== id);
        data.expenses = data.expenses.filter(e => e.category_id !== id);
        saveData();
        sendJSON(res, { success: true });
      }

      // Expense endpoints
      else if (req.url.startsWith('/api/expenses') && req.method === 'GET') {
        const urlParams = new URLSearchParams(req.url.split('?')[1]);
        const year = urlParams.get('year');
        const month = urlParams.get('month');

        let expenses = data.expenses.map(e => {
          const category = data.categories.find(c => c.id === e.category_id);
          return {
            ...e,
            category_name: category ? category.name : 'Unknown',
            category_color: category ? category.color : '#999999'
          };
        });

        if (year && month) {
          const yearStr = year.toString();
          const monthStr = month.toString().padStart(2, '0');
          expenses = expenses.filter(e => {
            const expenseDate = new Date(e.date);
            const expenseYear = expenseDate.getFullYear().toString();
            const expenseMonth = (expenseDate.getMonth() + 1).toString().padStart(2, '0');
            return expenseYear === yearStr && expenseMonth === monthStr;
          });
        }

        expenses.sort((a, b) => new Date(b.date) - new Date(a.date) || new Date(b.created_at) - new Date(a.created_at));
        sendJSON(res, expenses);
      } else if (req.url === '/api/expenses' && req.method === 'POST') {
        const { amount, categoryId, note, date } = parsedBody;

        const newExpense = {
          id: getNextId(data.expenses),
          amount,
          category_id: categoryId,
          note: note || null,
          date,
          created_at: new Date().toISOString()
        };

        data.expenses.push(newExpense);
        saveData();
        sendJSON(res, { id: newExpense.id });
      } else if (req.url.startsWith('/api/expenses/') && req.method === 'PUT') {
        const id = parseInt(req.url.split('/')[3]);
        const { amount, categoryId, note, date } = parsedBody;

        const expense = data.expenses.find(e => e.id === id);
        if (expense) {
          expense.amount = amount;
          expense.category_id = categoryId;
          expense.note = note || null;
          expense.date = date;
          saveData();
          sendJSON(res, { success: true });
        } else {
          res.writeHead(404);
          res.end('Expense not found');
        }
      } else if (req.url.startsWith('/api/expenses/') && req.method === 'DELETE') {
        const id = parseInt(req.url.split('/')[3]);

        data.expenses = data.expenses.filter(e => e.id !== id);
        saveData();
        sendJSON(res, { success: true });
      }

      // Statistics endpoint
      else if (req.url.startsWith('/api/statistics') && req.method === 'GET') {
        const urlParams = new URLSearchParams(req.url.split('?')[1]);
        const year = urlParams.get('year');
        const month = urlParams.get('month');

        const yearStr = year.toString();
        const monthStr = month.toString().padStart(2, '0');

        const monthExpenses = data.expenses.filter(e => {
          const expenseDate = new Date(e.date);
          const expenseYear = expenseDate.getFullYear().toString();
          const expenseMonth = (expenseDate.getMonth() + 1).toString().padStart(2, '0');
          return expenseYear === yearStr && expenseMonth === monthStr;
        });

        // Daily totals
        const dailyTotals = {};
        monthExpenses.forEach(e => {
          if (!dailyTotals[e.date]) {
            dailyTotals[e.date] = 0;
          }
          dailyTotals[e.date] += e.amount;
        });

        const dailyTotalsArray = Object.keys(dailyTotals).map(date => ({
          date,
          total: dailyTotals[date]
        }));

        // Monthly total
        const monthlyTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

        sendJSON(res, {
          dailyTotals: dailyTotalsArray,
          monthlyTotal
        });
      }

      else {
        res.writeHead(404);
        res.end('Not found');
      }
    } catch (error) {
      console.error('Error:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message }));
    }
  });
});

function sendJSON(res, data) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
