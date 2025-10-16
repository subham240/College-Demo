// MongoDB initialization script for AI CRM System
db = db.getSiblingDB('ai-crm');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'password', 'role'],
      properties: {
        name: { bsonType: 'string' },
        email: { bsonType: 'string', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' },
        password: { bsonType: 'string', minLength: 6 },
        role: { enum: ['admin', 'agent', 'manager'] }
      }
    }
  }
});

db.createCollection('clients', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['firstName', 'lastName', 'email', 'phone'],
      properties: {
        firstName: { bsonType: 'string' },
        lastName: { bsonType: 'string' },
        email: { bsonType: 'string', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' },
        phone: { bsonType: 'string' },
        status: { enum: ['lead', 'prospect', 'student', 'alumni', 'inactive'] }
      }
    }
  }
});

db.createCollection('interactions');
db.createCollection('aiscripts');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.clients.createIndex({ email: 1 });
db.clients.createIndex({ phone: 1 });
db.clients.createIndex({ status: 1 });
db.clients.createIndex({ assignedTo: 1 });
db.clients.createIndex({ createdAt: -1 });

db.interactions.createIndex({ client: 1, createdAt: -1 });
db.interactions.createIndex({ user: 1, createdAt: -1 });
db.interactions.createIndex({ type: 1, createdAt: -1 });
db.interactions.createIndex({ 'aiAnalysis.sentiment': 1 });

db.aiscripts.createIndex({ category: 1, purpose: 1 });
db.aiscripts.createIndex({ isActive: 1, isPublic: 1 });
db.aiscripts.createIndex({ createdBy: 1 });

// Insert default admin user
db.users.insertOne({
  name: 'Admin User',
  email: 'admin@vitamcollege.com',
  password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
  role: 'admin',
  phone: '+1234567890',
  department: 'IT',
  isActive: true,
  preferences: {
    language: 'en',
    timezone: 'UTC',
    notifications: {
      email: true,
      sms: false,
      push: true
    }
  },
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully!');
