# 🚀 Deployment Guide

This guide covers various ways to deploy your Telegram chatbot to production.

## Prerequisites
- Telegram Bot Token (from @BotFather)
- A domain or hosting service (for webhook mode)
- Basic command line knowledge

**Note**: No database installation needed! Data is stored as JSON files.

---

## 🐳 Option 1: Docker & Docker Compose (Recommended)

### Local Testing with Docker Compose

```bash
# 1. Set your bot token in terminal
export BOT_TOKEN="your_telegram_bot_token"

# 2. Start the bot
docker-compose up --build

# 3. The bot will start in polling mode
# 4. To stop: Ctrl+C then docker-compose down
```

### Production with Docker

```bash
# 1. Build the image
docker build -t telegram-chatbot .

# 2. Run the container (data will persist in named volume)
docker run -e BOT_TOKEN="your_token" \
           -v chatbot-data:/app/data \
           -p 3000:3000 \
           telegram-chatbot
```

---

## ☁️ Option 2: Heroku Deployment

### Prerequisites
- Heroku account
- Heroku CLI installed
- Git repository

### Steps

```bash
# 1. Create Heroku app
heroku create your-app-name

# 2. Set environment variables
heroku config:set BOT_TOKEN="your_telegram_bot_token"
heroku config:set BOT_WEBHOOK_URL="https://your-app-name.herokuapp.com/bot"
heroku config:set NODE_ENV="production"

# 4. Deploy
git push heroku main

# 5. Check logs
heroku logs --tail
```

### Create Procfile (if not exists)
```
web: npm start
```

---

## 🌐 Option 3: AWS Lambda + API Gateway

### Setup

1. **Create Lambda Function**
   - Runtime: Node.js 16.x
   - Memory: 256 MB
   - Timeout: 30 seconds

2. **Install Dependencies**
   ```bash
   npm install telegraf mongoose
   ```

3. **Create lambda handler** (requires modification of index.js)

4. **Create API Gateway**
   - POST method for `/bot`
   - Integration type: Lambda

5. **Set Environment Variables**
   ```
   BOT_TOKEN=your_token
   MONGODB_URI=your_mongodb_uri
   ```

6. **Deploy**
   - Use AWS CLI or console
   - Get webhook URL from API Gateway

---

## 🔷 Option 4: DigitalOcean Droplet

### Initial Setup

```bash
# 1. SSH into server
ssh root@your_server_ip

# 2. Update system
apt update && apt upgrade -y

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
apt install -y nodejs

# 4. Install MongoDB
apt install -y mongodb

# 5. Start MongoDB
systemctl start mongodb
systemctl enable mongodb
```

### Deploy Application

```bash
# 6. Clone repository
git clone <your_repo_url> /opt/telegram-chatbot
cd /opt/telegram-chatbot

# 7. Install dependencies
npm install

# 8. Create .env
cp .env.example .env
# Edit .env with your settings

# 9. Install PM2 (process manager)
npm install -g pm2

# 10. Start bot with PM2
pm2 start src/index.js --name telegram-bot

# 11. Set up auto-start
pm2 startup
pm2 save

# 12. Setup Nginx as reverse proxy (optional)
apt install -y nginx
```

### Nginx Configuration (optional reverse proxy)

```bash
# Create Nginx config
cat > /etc/nginx/sites-available/telegram-bot << 'EOF'
server {
    listen 80;
    server_name your_domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/telegram-bot /etc/nginx/sites-enabled/

# Test and reload
nginx -t
systemctl reload nginx

# Get SSL certificate with Certbot
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your_domain.com
```

---

## 🚀 Option 5: Google Cloud Run

### Prerequisites
- Google Cloud account
- gcloud CLI
- Docker installed

### Steps

```bash
# 1. Create project
gcloud projects create telegram-bot-project

# 2. Set project
gcloud config set project telegram-bot-project

# 3. Authenticate
gcloud auth login

# 4. Create .env with environment variables
cat > .env.production << 'EOF'
BOT_TOKEN=your_token
MONGODB_URI=your_mongodb_uri
NODE_ENV=production
EOF

# 5. Build and push image
gcloud builds submit --tag gcr.io/telegram-bot-project/telegram-bot

# 6. Deploy to Cloud Run
gcloud run deploy telegram-bot \
  --image gcr.io/telegram-bot-project/telegram-bot \
  --platform managed \
  --region us-central1 \
  --memory 512Mi \
  --timeout 3600 \
  --set-env-vars BOT_TOKEN="your_token" \
  --set-env-vars MONGODB_URI="your_mongodb_uri"

# 7. Get webhook URL from output
# Use this URL as BOT_WEBHOOK_URL in your config
```

---

## 🐧 Option 6: Bash Script for VPS

Create `deploy.sh`:

```bash
#!/bin/bash

echo "🤖 Deploying Telegram Chatbot..."

# Change to app directory
cd /opt/telegram-chatbot

# Update from git
git pull origin main

# Install dependencies
npm install

# Stop old process
pm2 delete telegram-bot 2>/dev/null || true

# Start new process
pm2 start src/index.js --name telegram-bot

# Save PM2 config
pm2 save

echo "✅ Deployment complete!"
```

Then add to crontab for automatic deployments:
```bash
# Edit crontab
crontab -e

# Add line (deploy every day at 2 AM)
0 2 * * * /opt/telegram-chatbot/deploy.sh
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
- Never commit `.env` file
- Use `.env.example` for template
- Rotate tokens regularly

### 2. HTTPS/SSL
- Always use HTTPS for webhooks
- Use Let's Encrypt (free certificates)
- Enable auto-renewal

### 3. Firewall
- Only expose necessary ports
- Use security groups/firewall rules
- Restrict database access

### 4. Monitoring
- Set up error alerts
- Monitor bot logs
- Use monitoring tools (DataDog, New Relic, etc.)

### 5. Backups
- Regular MongoDB backups
- Store backups in separate location
- Test restore procedures

---

## 📊 Monitoring & Logging

### With PM2

```bash
# View logs
pm2 logs telegram-bot

# Monitor resources
pm2 monit

# Get status
pm2 status
```

### With ELK Stack (Optional)

```bash
# Install Elasticsearch, Logstash, Kibana
docker run -d \
  -e "discovery.type=single-node" \
  -p 9200:9200 \
  docker.elastic.co/elasticsearch/elasticsearch:8.0.0
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Telegram Bot

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Run tests
        run: npm test
      
      - name: Deploy to production
        run: |
          ssh user@your_server << 'EOF'
            cd /opt/telegram-chatbot
            git pull
            npm install
            pm2 restart telegram-bot
          EOF
```

---

## ❌ Troubleshooting Deployment

### Bot not receiving messages
1. Check if webhook URL is correct
2. Verify bot token
3. Check firewall rules
4. Test endpoint with curl:
   ```bash
   curl -X GET https://api.telegram.org/botYOUR_TOKEN/getMe
   ```

### Database connection fails
1. Verify MongoDB URI
2. Check network connectivity
3. Test connection locally:
   ```bash
   node -e "require('mongoose').connect('your_uri')"
   ```

### High memory usage
1. Check for memory leaks
2. Increase container memory limits
3. Optimize database queries
4. Monitor with `pm2 monit`

### Reminders not sending
1. Verify scheduler is running
2. Check system time zone
3. Test cron expressions
4. Review logs for errors

---

## 📞 Support

- Check logs: `pm2 logs` or Docker logs
- Review README.md
- Check Telegram Bot API docs: https://core.telegram.org/bots/api
- Telegraf docs: https://telegraf.js.org/

---

**Happy deploying! 🚀**
