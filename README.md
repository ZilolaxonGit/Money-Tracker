# Daily Money Tracker

A beautiful, modern money tracking application with an Outlook-style calendar interface, built with vanilla JavaScript and JSON storage.

## Features

- **Budget Management**: Set monthly budgets with automatic daily budget calculation
- **Expense Tracking**: Add, edit, and delete expenses with categories and notes
- **Category Management**: Create custom categories with color coding
- **Outlook-Style Calendar**: Professional calendar view inspired by Microsoft Outlook
  - Clean, grid-based layout with clear borders
  - Today's date highlighted in yellow with blue border
  - Weekend days shown with subtle gray background
  - Hover effects for better interactivity
- **Number Formatting**: Automatic thousands separators (e.g., 1 000 000) for easy reading
- **Reports & Statistics**: Comprehensive analytics including weekly breakdowns and trends
- **Modern Design**: Glassmorphism effects, gradient accents, smooth animations
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **JSON Storage**: Simple, reliable file-based data persistence

## Setup Instructions

### Prerequisites

- Node.js (version 14 or higher)

### Start the Server

```bash
cd money-tracker
npm start
```

The app will be available at: http://localhost:3000

**Note**: No installation required! The app uses JSON file storage, so there are no dependencies to install.

## Usage Guide

### 1. Set Your Monthly Budget

- Click "Set Budget" button
- Enter your monthly budget (numbers are automatically formatted with spaces as you type)
- Example: Type "1000000" and it displays as "1 000 000"
- The app automatically calculates your daily budget based on the days in the selected month

### 2. Add Expenses

- Click "Add Expense" button or click any day in the calendar
- Enter amount (automatic formatting with thousands separators)
- Select category, add optional note
- Choose the date
- Click "Save Expense"

### 3. Manage Categories

- Click "Categories" button
- Add new categories with custom names and colors
- Delete categories you don't need (note: this will delete all expenses in that category)
- Categories are displayed with modern hover effects

### 4. View Calendar (Outlook-Style)

- **Professional grid layout**: Clean borders and clear day cells
- **Today's date**: Highlighted in yellow with a blue border
- **Weekend days**: Subtle gray background for easy identification
- **Spent amounts**: Displayed in red boxes when expenses exist
- **Hover effects**: Days highlight when you hover over them
- Click any day to view and manage expenses for that day

### 5. View Reports

- Switch to "Reports" tab
- See monthly overview, spending analysis, and weekly breakdowns
- Track projected spending based on current trends

## Project Structure

```
money-tracker/
├── server-json.js         # Node.js server with JSON file storage
├── package.json           # Project configuration
├── index.html             # Main HTML file
├── styles.css             # Modern responsive CSS with Outlook-style calendar
├── js/
│   ├── app.js            # Main application logic with number formatting
│   ├── api.js            # API communication module
│   ├── calculations.js   # Centralized calculations
│   ├── calendar.js       # Outlook-style calendar view component
│   └── reports.js        # Reports and statistics
└── data.json             # JSON data store (created automatically)
```

## Technical Details

### Data Structure

**data.json** contains three arrays:
- **budgets**: Monthly budget records with calculated daily budget
- **categories**: Category definitions with names and colors (includes defaults)
- **expenses**: Individual expense records with amount, category, note, and date

### Engineering Principles

- **No external frameworks**: Pure vanilla JavaScript
- **Modular architecture**: Separated concerns across multiple files
- **Centralized calculations**: All math in one module
- **Defensive edge case handling**: Leap years, empty days, etc.
- **Clear separation**: Backend API separate from UI logic

## API Endpoints

### Budget
- `GET /api/budget?year={year}&month={month}` - Get budget for month
- `POST /api/budget` - Create/update budget

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Expenses
- `GET /api/expenses?year={year}&month={month}` - List expenses for month
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/{id}` - Update expense
- `DELETE /api/expenses/{id}` - Delete expense

### Statistics
- `GET /api/statistics?year={year}&month={month}` - Get monthly statistics

## Deployment

Ready to deploy to production? See **[DEPLOYMENT.md](DEPLOYMENT.md)** for detailed instructions.

**Quick Deploy Options:**
- **Railway** (Recommended) - Easiest with persistent storage
- **Render** - Free tier available
- **Vercel** - Great performance (requires database)
- **DigitalOcean** - Full control

**Quick Start:** Push to GitHub → Deploy to Railway in 2 minutes!

## Browser Support

Works on all modern browsers that support:
- ES6+ JavaScript
- CSS Grid
- Fetch API
- LocalStorage

## License

MIT
