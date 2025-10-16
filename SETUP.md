# AI-Enabled CRM System - Setup Guide

This guide will help you set up and run the AI-Enabled CRM System for Vitam College.

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

### Option 1: Development Setup (Recommended for Development)

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd ai-crm-system
   ```

2. **Make the startup script executable**:
   ```bash
   chmod +x start-dev.sh
   ```

3. **Start MongoDB**:
   ```bash
   # On Ubuntu/Debian
   sudo systemctl start mongod
   
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Windows
   net start MongoDB
   ```

4. **Run the development environment**:
   ```bash
   ./start-dev.sh
   ```

   This script will:
   - Check prerequisites
   - Install dependencies
   - Create environment files
   - Start both backend and frontend servers

5. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - Health Check: http://localhost:5000/api/health

### Option 2: Docker Setup (Recommended for Production)

1. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Update environment variables** in `.env`:
   ```env
   OPENAI_API_KEY=your-openai-api-key-here
   TWILIO_ACCOUNT_SID=your-twilio-account-sid
   TWILIO_AUTH_TOKEN=your-twilio-auth-token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

3. **Start with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - MongoDB: localhost:27017

## 🔧 Manual Setup

If you prefer to set up each component manually:

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd ai-crm-backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   BASE_URL=http://localhost:5000
   MONGODB_URI=mongodb://localhost:27017/ai-crm
   JWT_SECRET=your-super-secret-jwt-key-here
   OPENAI_API_KEY=your-openai-api-key-here
   TWILIO_ACCOUNT_SID=your-twilio-account-sid
   TWILIO_AUTH_TOKEN=your-twilio-auth-token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

5. **Start the backend server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd ai-crm-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

5. **Start the frontend server**:
   ```bash
   npm start
   ```

## 🔑 API Keys Configuration

### OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an account or sign in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and add it to your `.env` file

### Twilio Configuration

1. Go to [Twilio Console](https://console.twilio.com/)
2. Create an account or sign in
3. Get your Account SID and Auth Token from the dashboard
4. Purchase a phone number for calling
5. Add these values to your `.env` file

## 🗄️ Database Setup

### MongoDB Setup

1. **Install MongoDB**:
   - Follow the [MongoDB installation guide](https://docs.mongodb.com/manual/installation/)

2. **Start MongoDB service**:
   ```bash
   # On Ubuntu/Debian
   sudo systemctl start mongod
   sudo systemctl enable mongod
   
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Windows
   net start MongoDB
   ```

3. **Verify MongoDB is running**:
   ```bash
   mongosh --eval "db.runCommand('ping')"
   ```

### Database Initialization

The system will automatically create the necessary collections and indexes when you first run the application. A default admin user will be created with:

- **Email**: admin@vitamcollege.com
- **Password**: password

**⚠️ Important**: Change the default admin password immediately after first login!

## 🧪 Testing the Setup

### Backend Health Check

Test if the backend is running correctly:

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "AI CRM Backend"
}
```

### Frontend Access

1. Open your browser
2. Navigate to http://localhost:3000
3. You should see the login page
4. Use the default admin credentials to login

### Database Connection

Test MongoDB connection:

```bash
mongosh ai-crm --eval "db.users.find().pretty()"
```

## 🚨 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution**: Ensure MongoDB is running
```bash
sudo systemctl start mongod  # Ubuntu/Debian
brew services start mongodb-community  # macOS
```

#### 2. Port Already in Use
```
Error: listen EADDRINUSE :::5000
```

**Solution**: Kill the process using the port
```bash
lsof -ti:5000 | xargs kill -9
```

#### 3. Node Modules Not Found
```
Error: Cannot find module
```

**Solution**: Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

#### 4. Environment Variables Not Loaded
```
Error: OPENAI_API_KEY is not defined
```

**Solution**: Ensure `.env` file exists and contains the required variables
```bash
cp .env.example .env
# Edit .env file with your actual values
```

### Logs and Debugging

#### Backend Logs
```bash
cd ai-crm-backend
npm run dev
# Check console output for errors
```

#### Frontend Logs
```bash
cd ai-crm-frontend
npm start
# Check browser console for errors
```

#### MongoDB Logs
```bash
# Check MongoDB logs
tail -f /var/log/mongodb/mongod.log  # Ubuntu/Debian
tail -f /usr/local/var/log/mongodb/mongo.log  # macOS
```

## 🔒 Security Considerations

### Production Deployment

1. **Change default passwords**
2. **Use strong JWT secrets**
3. **Enable HTTPS**
4. **Configure firewall rules**
5. **Set up proper database authentication**
6. **Regular security updates**

### Environment Variables

Never commit `.env` files to version control. Always use `.env.example` as a template.

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Ensure all prerequisites are installed
4. Verify environment variables are set correctly
5. Check if all required services are running

## 🎯 Next Steps

After successful setup:

1. **Login** with admin credentials
2. **Create additional users** for your team
3. **Add client data** to test the system
4. **Configure AI scripts** for automated calling
5. **Set up Twilio** for actual phone calls
6. **Customize** the system for your needs

---

**Happy coding! 🚀**
