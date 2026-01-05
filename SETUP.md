# Setup Instructions

## Quick Start

1. **Install Dependencies**

Open a new terminal window and run:

```bash
cd ~/Desktop/money-tracker
npm install
```

If you encounter any issues, ensure you have Node.js installed (version 16 or higher recommended).

2. **Start the Server**

```bash
npm start
```

The server will start on port 3000. You should see:
```
Server running at http://localhost:3000/
```

3. **Open in Browser**

Visit: http://localhost:3000

## Troubleshooting

### Installation Issues

If `npm install` fails with compilation errors for `better-sqlite3`:

**Option 1: Use a compatible Node version**
```bash
# Install Node.js v20 LTS using nvm
nvm install 20
nvm use 20
npm install
```

**Option 2: Install build tools** (if you don't have them)
```bash
# On macOS
xcode-select --install
```

### Port Already in Use

If port 3000 is already in use, edit `server.js` and change:
```javascript
const PORT = 3000;
```
to another port like:
```javascript
const PORT = 3001;
```

## First Time Usage

1. **Set a Budget**
   - Click "Set Budget" button
   - Enter your monthly budget (e.g., 5000000 for 5 million soʻm)
   - The app will automatically calculate your daily budget

2. **Add Categories** (Optional)
   - Default categories are already provided
   - Click "Categories" to add custom ones

3. **Add Expenses**
   - Click "Add Expense"
   - Fill in amount, category, and optional note
   - Save and see it appear in the calendar

## File Structure

```
money-tracker/
├── server.js              # Backend server
├── index.html             # Main HTML
├── styles.css             # All styles
├── js/
│   ├── app.js            # Main app logic
│   ├── api.js            # API calls
│   ├── calculations.js   # All calculations
│   ├── calendar.js       # Calendar component
│   └── reports.js        # Reports component
├── package.json
├── README.md
└── money_tracker.db      # Created on first run
```

## Default Categories

The app comes with these pre-configured categories:
- Food (Green)
- Transport (Blue)
- Shopping (Orange)
- Entertainment (Purple)
- Bills (Red)
- Other (Grey)

You can add, edit, or delete these as needed.

## Data Storage

All data is stored locally in `money_tracker.db` (SQLite database). This file will be created automatically when you first start the server.

**Backup**: To backup your data, simply copy the `money_tracker.db` file to a safe location.

**Reset**: To start fresh, delete `money_tracker.db` and restart the server.
