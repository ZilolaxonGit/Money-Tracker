const http = require('http');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Initialize SQLite database
const db = new Database('money_tracker.db');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS budget (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    monthly_amount REAL NOT NULL,
    daily_amount REAL NOT NULL,
    days_in_month INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(year, month)
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    note TEXT,
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
  CREATE INDEX IF NOT EXISTS idx_budget_year_month ON budget(year, month);
`);

// Insert default categories if none exist
const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get();
if (categoryCount.count === 0) {
  const insertCategory = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)');
  insertCategory.run('Food', '#4CAF50');
  insertCategory.run('Transport', '#2196F3');
  insertCategory.run('Shopping', '#FF9800');
  insertCategory.run('Entertainment', '#9C27B0');
  insertCategory.run('Bills', '#F44336');
  insertCategory.run('Other', '#607D8B');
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
      if (req.url === '/api/budget' && req.method === 'GET') {
        const { year, month } = parseQuery(req.url);
        const budget = db.prepare('SELECT * FROM budget WHERE year = ? AND month = ?').get(year, month);
        sendJSON(res, budget || null);
      } else if (req.url === '/api/budget' && req.method === 'POST') {
        const { year, month, monthlyAmount, daysInMonth } = parsedBody;
        const dailyAmount = monthlyAmount / daysInMonth;
        const stmt = db.prepare(`
          INSERT INTO budget (year, month, monthly_amount, daily_amount, days_in_month)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(year, month) DO UPDATE SET
            monthly_amount = excluded.monthly_amount,
            daily_amount = excluded.daily_amount,
            days_in_month = excluded.days_in_month
        `);
        stmt.run(year, month, monthlyAmount, dailyAmount, daysInMonth);
        sendJSON(res, { success: true });
      }

      // Category endpoints
      else if (req.url === '/api/categories' && req.method === 'GET') {
        const categories = db.prepare('SELECT * FROM categories ORDER BY name').all();
        sendJSON(res, categories);
      } else if (req.url === '/api/categories' && req.method === 'POST') {
        const { name, color } = parsedBody;
        const stmt = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)');
        const result = stmt.run(name, color);
        sendJSON(res, { id: result.lastInsertRowid, name, color });
      } else if (req.url.startsWith('/api/categories/') && req.method === 'PUT') {
        const id = parseInt(req.url.split('/')[3]);
        const { name, color } = parsedBody;
        const stmt = db.prepare('UPDATE categories SET name = ?, color = ? WHERE id = ?');
        stmt.run(name, color, id);
        sendJSON(res, { success: true });
      } else if (req.url.startsWith('/api/categories/') && req.method === 'DELETE') {
        const id = parseInt(req.url.split('/')[3]);
        const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
        stmt.run(id);
        sendJSON(res, { success: true });
      }

      // Expense endpoints
      else if (req.url === '/api/expenses' && req.method === 'GET') {
        const { year, month } = parseQuery(req.url);
        let query = 'SELECT e.*, c.name as category_name, c.color as category_color FROM expenses e JOIN categories c ON e.category_id = c.id';
        let params = [];

        if (year && month) {
          query += ' WHERE strftime("%Y", date) = ? AND strftime("%m", date) = ?';
          params = [year.toString(), month.toString().padStart(2, '0')];
        }

        query += ' ORDER BY date DESC, created_at DESC';
        const expenses = db.prepare(query).all(...params);
        sendJSON(res, expenses);
      } else if (req.url === '/api/expenses' && req.method === 'POST') {
        const { amount, categoryId, note, date } = parsedBody;
        const stmt = db.prepare('INSERT INTO expenses (amount, category_id, note, date) VALUES (?, ?, ?, ?)');
        const result = stmt.run(amount, categoryId, note || null, date);
        sendJSON(res, { id: result.lastInsertRowid });
      } else if (req.url.startsWith('/api/expenses/') && req.method === 'PUT') {
        const id = parseInt(req.url.split('/')[3]);
        const { amount, categoryId, note, date } = parsedBody;
        const stmt = db.prepare('UPDATE expenses SET amount = ?, category_id = ?, note = ?, date = ? WHERE id = ?');
        stmt.run(amount, categoryId, note || null, date, id);
        sendJSON(res, { success: true });
      } else if (req.url.startsWith('/api/expenses/') && req.method === 'DELETE') {
        const id = parseInt(req.url.split('/')[3]);
        const stmt = db.prepare('DELETE FROM expenses WHERE id = ?');
        stmt.run(id);
        sendJSON(res, { success: true });
      }

      // Statistics endpoint
      else if (req.url === '/api/statistics' && req.method === 'GET') {
        const { year, month } = parseQuery(req.url);
        const yearStr = year.toString();
        const monthStr = month.toString().padStart(2, '0');

        // Daily totals
        const dailyTotals = db.prepare(`
          SELECT date, SUM(amount) as total
          FROM expenses
          WHERE strftime("%Y", date) = ? AND strftime("%m", date) = ?
          GROUP BY date
        `).all(yearStr, monthStr);

        // Monthly total
        const monthlyTotal = db.prepare(`
          SELECT SUM(amount) as total
          FROM expenses
          WHERE strftime("%Y", date) = ? AND strftime("%m", date) = ?
        `).get(yearStr, monthStr);

        sendJSON(res, {
          dailyTotals,
          monthlyTotal: monthlyTotal.total || 0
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

function parseQuery(url) {
  const queryString = url.split('?')[1];
  if (!queryString) return {};

  const params = {};
  queryString.split('&').forEach(param => {
    const [key, value] = param.split('=');
    params[key] = decodeURIComponent(value);
  });
  return params;
}

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
