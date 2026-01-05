# GitHub Setup Guide

Before deploying, you need to push your code to GitHub. Here's how:

## Step 1: Initialize Git Repository (if not already done)

```bash
cd /Users/ixtiyorovazilola/Desktop/money-tracker

# Initialize git repository
git init

# Add all files
git add .

# Create your first commit
git commit -m "Initial commit - Money Tracker app"
```

## Step 2: Create a GitHub Repository

1. Go to https://github.com
2. Sign in to your account (or create one if you don't have it)
3. Click the "+" icon in the top right corner
4. Select "New repository"
5. Fill in the details:
   - **Repository name:** `money-tracker`
   - **Description:** "Daily money tracker with Outlook-style calendar"
   - **Visibility:** Public (or Private if you prefer)
   - **DO NOT** check "Initialize with README" (you already have one)
6. Click "Create repository"

## Step 3: Connect and Push to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/money-tracker.git

# Push your code
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 4: Verify

1. Refresh your GitHub repository page
2. You should see all your files

## Future Updates

After making changes to your code:

```bash
# Stage your changes
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Common Issues

### Authentication Error

If you get an authentication error, you need to set up authentication:

**Option 1: Personal Access Token (Recommended)**
1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with "repo" scope
3. Use the token as your password when pushing

**Option 2: SSH Key**
1. Generate SSH key: `ssh-keygen -t ed25519 -C "your_email@example.com"`
2. Add key to GitHub: Settings → SSH and GPG keys → New SSH key
3. Change remote URL to SSH:
   ```bash
   git remote set-url origin git@github.com:YOUR_USERNAME/money-tracker.git
   ```

### Files Not Showing

Make sure you're not in a nested git repository:
```bash
# Check if you're in a git repo
git status

# If it says "Not a git repository", run git init first
```

## Next Steps

Once your code is on GitHub, you're ready to deploy! Check out [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

## Need Help?

- GitHub Docs: https://docs.github.com/en/get-started
- Git Tutorial: https://www.atlassian.com/git/tutorials
