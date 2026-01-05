# Deployment Guide

This guide will help you deploy the Money Tracker application to various cloud platforms.

## Prerequisites

Before deploying, make sure you have:
- A GitHub account
- Your project code pushed to a GitHub repository

## Option 1: Deploy to Railway (Recommended - Easiest)

Railway is the easiest option with automatic deployments and persistent storage.

### Steps:

1. **Create a Railway account**
   - Go to https://railway.app
   - Sign up with your GitHub account

2. **Create a new project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your money-tracker repository

3. **Configure the project**
   - Railway will automatically detect your Node.js app
   - No additional configuration needed!

4. **Deploy**
   - Railway will automatically deploy your app
   - You'll get a public URL like: `https://money-tracker.up.railway.app`

5. **Done!** Your app is live and will persist data between restarts.

**Pros:**
- Easiest setup
- Automatic deployments on git push
- Free tier available ($5/month credit)
- Persistent file storage (data.json will persist)
- Great for full-stack apps

---

## Option 2: Deploy to Render

Render is another great option with a generous free tier.

### Steps:

1. **Create a Render account**
   - Go to https://render.com
   - Sign up with your GitHub account

2. **Create a new Web Service**
   - Click "New +" and select "Web Service"
   - Connect your GitHub repository

3. **Configure the service**
   - Name: `money-tracker`
   - Environment: `Node`
   - Build Command: Leave empty (or `echo "No build needed"`)
   - Start Command: `node server-json.js`

4. **Deploy**
   - Click "Create Web Service"
   - Render will deploy your app
   - You'll get a URL like: `https://money-tracker.onrender.com`

5. **Note about storage**
   - Free tier: Disk storage is ephemeral (data resets on restart)
   - Paid tier ($7/month): Persistent disk storage available

**Pros:**
- Free tier available
- Easy to use
- Good performance
- Auto-deploys on git push

**Cons:**
- Free tier has ephemeral storage (data resets)
- Free tier sleeps after 15 mins of inactivity

---

## Option 3: Deploy to Vercel

Vercel is optimized for serverless deployments.

### Steps:

1. **Create a Vercel account**
   - Go to https://vercel.com
   - Sign up with your GitHub account

2. **Import your project**
   - Click "Add New" → "Project"
   - Import your GitHub repository

3. **Configure the project**
   - Vercel will auto-detect settings
   - No configuration needed (vercel.json is already set up)

4. **Deploy**
   - Click "Deploy"
   - You'll get a URL like: `https://money-tracker.vercel.app`

**Important Note:**
Vercel uses serverless functions, which means:
- Each request runs in a separate isolated environment
- File storage (data.json) won't persist between requests
- **You'll need to use a database** instead of JSON file storage

To use Vercel properly, you'd need to:
- Switch to a cloud database (MongoDB Atlas, PostgreSQL, etc.)
- Or use Vercel's KV storage

**Pros:**
- Great for frontend and serverless APIs
- Excellent performance
- Free tier available

**Cons:**
- Requires database for persistence
- More complex setup for this app

---

## Option 4: Deploy to DigitalOcean App Platform

DigitalOcean provides a simple platform with great pricing.

### Steps:

1. **Create a DigitalOcean account**
   - Go to https://www.digitalocean.com/products/app-platform
   - Sign up and verify your account

2. **Create a new App**
   - Click "Create App"
   - Choose "GitHub" as your source
   - Select your repository

3. **Configure the app**
   - Detected source will be Node.js
   - Run Command: `node server-json.js`
   - HTTP Port: 3000 (or leave default)

4. **Choose a plan**
   - Basic plan: $5/month (includes persistent storage)
   - Starter plan: $0/month (limited resources, no persistence)

5. **Deploy**
   - Click "Create Resources"
   - Your app will be deployed

**Pros:**
- Simple interface
- Good pricing
- Persistent storage on paid plans
- Great documentation

**Cons:**
- No free tier with persistence
- Minimum $5/month for basic features

---

## Option 5: Traditional VPS (DigitalOcean Droplet, AWS EC2, etc.)

For more control, you can deploy to a VPS.

### Quick Setup (Ubuntu):

```bash
# 1. SSH into your server
ssh root@your-server-ip

# 2. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Clone your repository
git clone https://github.com/yourusername/money-tracker.git
cd money-tracker

# 4. Install PM2 (process manager)
sudo npm install -g pm2

# 5. Start the app
pm2 start server-json.js --name money-tracker

# 6. Set up PM2 to start on boot
pm2 startup
pm2 save

# 7. Install and configure Nginx (optional, for better performance)
sudo apt-get install nginx
# Configure nginx to proxy to your app on port 3000
```

**Pros:**
- Full control
- Can handle any scale
- Cheapest for high traffic ($5-10/month for basic droplet)

**Cons:**
- Requires server management skills
- More setup and maintenance
- Need to handle security updates

---

## Recommended Deployment Path

**For beginners or quick deployment:**
→ Use **Railway** (persistent storage, easy setup, $5/month credit)

**For free hosting (with limitations):**
→ Use **Render** (free tier available, data resets on restart)

**If you need persistence for free:**
→ Consider migrating to MongoDB Atlas (free tier) + Render/Vercel

**For production with traffic:**
→ Use **DigitalOcean App Platform** or **VPS with PM2**

---

## After Deployment

1. **Test your deployed app**
   - Visit your deployment URL
   - Create a budget, add categories, add expenses
   - Verify everything works

2. **Set up monitoring** (optional)
   - Use platform-specific monitoring tools
   - Set up uptime monitoring (e.g., UptimeRobot)

3. **Enable custom domain** (optional)
   - Most platforms support custom domains
   - Add your domain in platform settings
   - Update DNS records

4. **Regular backups** (for production use)
   - Download data.json regularly
   - Or switch to a proper database with automatic backups

---

## Troubleshooting

**Port issues:**
- Make sure server uses `process.env.PORT || 3000`
- Already configured in server-json.js

**Data not persisting:**
- Check if platform supports persistent storage
- Railway: ✅ Yes
- Render Free: ❌ No (ephemeral)
- Vercel: ❌ No (serverless)

**App sleeping:**
- Free tiers often sleep after inactivity
- Use a cron job or uptime monitor to ping your app
- Or upgrade to paid tier

---

## Need Help?

- Railway docs: https://docs.railway.app
- Render docs: https://render.com/docs
- Vercel docs: https://vercel.com/docs
- DigitalOcean docs: https://docs.digitalocean.com/products/app-platform/

For issues specific to this app, check the main README.md file.
