# AI-Enabled CRM System with Automated AI Calling

A comprehensive Customer Relationship Management (CRM) system designed specifically for Vitam College, featuring AI-powered automated calling, multi-channel communication, and advanced analytics.

## 🚀 Features

### Core CRM Functionality
- **Client Management**: Complete client lifecycle management with educational focus
- **Interaction Tracking**: Comprehensive logging of all client interactions
- **Lead Management**: Advanced lead nurturing and conversion tracking
- **Multi-channel Communication**: Calls, SMS, WhatsApp, and email integration

### AI-Powered Features
- **Automated AI Calling**: AI agents that can make outbound calls using natural language
- **Text-to-Speech**: High-quality voice synthesis using OpenAI TTS
- **Speech-to-Text**: Accurate transcription using OpenAI Whisper
- **Sentiment Analysis**: Real-time analysis of client interactions
- **Smart Scripts**: AI-generated and configurable call scripts
- **Conversation Processing**: Automatic extraction of insights and action items

### Analytics & Reporting
- **Real-time Dashboard**: Live updates on system performance
- **Call Analytics**: Detailed metrics on AI and manual calls
- **Client Analytics**: Comprehensive client engagement tracking
- **Sentiment Tracking**: Monitor client satisfaction over time
- **Conversion Funnels**: Track lead progression through the pipeline
- **Export Capabilities**: Data export in multiple formats

### Role-Based Access
- **Admin Dashboard**: Full system control and configuration
- **Agent Dashboard**: Client management and interaction tools
- **Manager Dashboard**: Analytics and team performance monitoring

## 🏗️ Architecture

### Backend (Node.js/Express)
- **RESTful API**: Comprehensive API for all CRM operations
- **Real-time Communication**: Socket.io for live updates
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication with role-based access
- **AI Integration**: OpenAI GPT, TTS, and Whisper APIs
- **Telephony**: Twilio integration for voice calls and messaging

### Frontend (React/TypeScript)
- **Modern UI**: Material-UI components with responsive design
- **Real-time Updates**: Socket.io client for live data
- **State Management**: React Context for global state
- **Type Safety**: Full TypeScript implementation
- **Routing**: React Router for navigation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- OpenAI API key
- Twilio account (for telephony features)

## 🛠️ Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd ai-crm-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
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

5. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd ai-crm-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

5. Start the frontend development server:
```bash
npm start
```

## 🚀 Usage

### Getting Started

1. **Access the Application**: Navigate to `http://localhost:3000`
2. **Register/Login**: Create an account or login with existing credentials
3. **Dashboard**: View system overview and key metrics
4. **Client Management**: Add and manage client information
5. **AI Calling**: Configure and initiate AI-powered calls
6. **Analytics**: Monitor performance and generate reports

### AI Calling Workflow

1. **Create AI Scripts**: Design conversation flows for different scenarios
2. **Configure Clients**: Set up client information and calling preferences
3. **Schedule Calls**: Set up automated calling schedules
4. **Monitor Calls**: Track call performance and outcomes
5. **Analyze Results**: Review call transcripts and sentiment analysis

### Multi-channel Communication

- **Voice Calls**: AI-powered and manual calling capabilities
- **SMS**: Automated text messaging
- **WhatsApp**: Business messaging integration
- **Email**: Automated email campaigns

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Client Management
- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create new client
- `GET /api/clients/:id` - Get client details
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### AI Calling
- `POST /api/calls/ai-call` - Initiate AI call
- `GET /api/calls/history` - Get call history
- `GET /api/calls/analytics` - Get call analytics
- `POST /api/calls/schedule` - Schedule calls

### AI Scripts
- `GET /api/ai/scripts` - Get all scripts
- `POST /api/ai/scripts` - Create new script
- `PUT /api/ai/scripts/:id` - Update script
- `POST /api/ai/scripts/:id/test` - Test script

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard data
- `GET /api/analytics/calls` - Get call analytics
- `GET /api/analytics/clients` - Get client analytics
- `GET /api/analytics/sentiment` - Get sentiment analysis

## 🔧 Configuration

### AI Model Configuration
- **GPT Models**: Configure which OpenAI model to use
- **Voice Settings**: Customize TTS voice, speed, and pitch
- **Language Support**: Multi-language support for international clients

### Telephony Settings
- **Twilio Configuration**: Set up phone numbers and webhooks
- **Call Routing**: Configure call handling and routing rules
- **Recording Settings**: Enable/disable call recording

### Database Configuration
- **MongoDB Connection**: Configure database connection string
- **Indexing**: Optimize database performance with proper indexing
- **Backup**: Set up automated database backups

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Granular permissions system
- **Data Encryption**: Sensitive data encryption at rest and in transit
- **API Rate Limiting**: Prevent abuse and ensure system stability
- **Input Validation**: Comprehensive input sanitization and validation

## 📈 Performance Optimization

- **Database Indexing**: Optimized queries with proper indexing
- **Caching**: Redis caching for frequently accessed data
- **CDN Integration**: Static asset delivery optimization
- **Real-time Updates**: Efficient WebSocket communication

## 🧪 Testing

### Backend Testing
```bash
cd ai-crm-backend
npm test
```

### Frontend Testing
```bash
cd ai-crm-frontend
npm test
```

## 🚀 Deployment

### Production Environment
1. Set up production MongoDB instance
2. Configure environment variables for production
3. Set up reverse proxy (Nginx)
4. Configure SSL certificates
5. Set up monitoring and logging

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation wiki

## 🔮 Future Enhancements

- **Machine Learning**: Advanced ML models for better predictions
- **Voice Cloning**: Custom voice generation for brand consistency
- **Integration APIs**: Third-party CRM integrations
- **Mobile App**: Native mobile application
- **Advanced Analytics**: Predictive analytics and forecasting
- **Multi-tenant Support**: Support for multiple organizations

---

**Built with ❤️ for Vitam College**
